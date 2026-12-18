-- ============================================================================
-- #GEBETA Campus Lounge Management & Food Ordering System
-- PostgreSQL Logical & Physical Database Schema (PostgreSQL 15+)
-- Institution: Addis Ababa Science and Technology University (AASTU)
-- Document Version: 1.0
-- ============================================================================
-- Design Notes:
-- 1. Direct-to-Lounge Payments: Order payments are transferred directly to
--    each lounge's bank account. #GEBETA does NOT escrow or hold order funds.
--    `payment_receipts` records student upload & receptionist verification.
-- 2. Platform Subscriptions: Separate from order payments (`subscriptions` and
--    `subscription_payments`), fixed at 30.00 ETB per Ethiopian calendar month
--    (months 1..13, including Pagume), verified by Finance Administrators.
-- 3. Single-Lounge Cart Enforcement: Composite FK (menu_item_id, lounge_id)
--    between `cart_items` and `menu_items` guarantees a cart only holds items
--    from `carts.lounge_id`.
-- 4. Active Kitchen Ticket Uniqueness: Partial unique index guarantees no
--    duplicate (lounge_id, ticket_color, ticket_number) among active tickets,
--    with ticket_number constrained to 1..100 (formatted 001..100).
-- 5. Dual Delivery Confirmation: `delivery_assignments` stores both
--    `delivery_person_confirmed_at` and `student_confirmed_at` timestamps.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUMERATED TYPES
-- ----------------------------------------------------------------------------

CREATE TYPE user_status_enum AS ENUM (
    'PENDING_VERIFICATION',
    'ACTIVE',
    'SUSPENDED',
    'DEACTIVATED'
);

CREATE TYPE role_code_enum AS ENUM (
    'STUDENT',
    'LOUNGE_OWNER',
    'LOUNGE_MANAGER',
    'RECEPTIONIST',
    'DELIVERY_PERSONNEL',
    'SUPER_ADMIN',
    'FINANCE_ADMIN',
    'SUPPORT_ADMIN'
);

CREATE TYPE lounge_verification_status_enum AS ENUM (
    'PENDING_ONBOARDING',
    'VERIFIED',
    'SUSPENDED',
    'REJECTED'
);

CREATE TYPE order_channel_enum AS ENUM (
    'ONLINE_APP',
    'POS_WALKIN'
);

CREATE TYPE fulfillment_type_enum AS ENUM (
    'PICKUP',
    'DELIVERY'
);

CREATE TYPE order_status_enum AS ENUM (
    'PENDING_ACCEPTANCE',
    'REJECTED',
    'ORDER_ACCEPTED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'READY_FOR_DELIVERY',
    'DELIVERY_PERSON_ASSIGNED',
    'PAYMENT_STATUS_CONFIRMED',
    'PICKED_UP_OUT_FOR_DELIVERY',
    'DELIVERED',
    'COMPLETED_PICKUP',
    'CANCELLED',
    'REASSIGNED'
);

CREATE TYPE payment_verification_status_enum AS ENUM (
    'UNPAID',
    'PENDING_VERIFICATION',
    'VERIFIED',
    'INVALID_REJECTED',
    'WALKIN_PAID'
);

CREATE TYPE subscription_status_enum AS ENUM (
    'PENDING_PAYMENT',
    'ACTIVE',
    'EXPIRED',
    'CANCELLED'
);

CREATE TYPE batch_status_enum AS ENUM (
    'OPEN',
    'READY_FOR_DISPATCH',
    'IN_TRANSIT',
    'COMPLETED',
    'CANCELLED'
);

CREATE TYPE delivery_assignment_status_enum AS ENUM (
    'ASSIGNED',
    'PAYMENT_CONFIRMED',
    'OUT_FOR_DELIVERY',
    'AWAITING_DUAL_CONFIRMATION',
    'DELIVERED',
    'FAILED_RETURNED'
);

CREATE TYPE ledger_entry_type_enum AS ENUM (
    'SUBSCRIPTION_FEE_COLLECTED',
    'DIRECT_ORDER_REPORTED',
    'PLATFORM_COMMISSION_ACCRUED',
    'COMMISSION_SETTLEMENT_RECORDED'
);

CREATE TYPE complaint_status_enum AS ENUM (
    'OPEN',
    'UNDER_LOUNGE_REVIEW',
    'ESCALATED_TO_SUPPORT',
    'RESOLVED',
    'DISMISSED'
);

CREATE TYPE support_ticket_status_enum AS ENUM (
    'OPEN',
    'IN_PROGRESS',
    'AWAITING_USER',
    'RESOLVED',
    'CLOSED'
);

CREATE TYPE notification_channel_enum AS ENUM (
    'IN_APP',
    'WEB_PUSH',
    'TELEGRAM'
);

-- ----------------------------------------------------------------------------
-- 1. USERS & 2. USER ROLES (RBAC)
-- ----------------------------------------------------------------------------

CREATE TABLE users (
    user_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name       VARCHAR(150) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    phone_number    VARCHAR(30)  NOT NULL UNIQUE,
    password_hash   TEXT         NOT NULL,
    telegram_chat_id VARCHAR(64) UNIQUE,
    status          user_status_enum NOT NULL DEFAULT 'ACTIVE',
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE user_roles (
    user_role_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    role_code       role_code_enum NOT NULL,
    assigned_by     UUID REFERENCES users(user_id) ON DELETE SET NULL,
    assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_user_role_active UNIQUE (user_id, role_code)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id) WHERE is_active = TRUE;

-- ----------------------------------------------------------------------------
-- 3. STUDENTS
-- ----------------------------------------------------------------------------

CREATE TABLE students (
    student_id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
    university_student_id   VARCHAR(50) NOT NULL UNIQUE,
    department              VARCHAR(120),
    academic_year           SMALLINT CHECK (academic_year BETWEEN 1 AND 7),
    dormitory_block         VARCHAR(60),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. LOUNGES & 5. LOUNGE STAFF
-- ----------------------------------------------------------------------------

CREATE TABLE lounges (
    lounge_id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id                   UUID NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    name                            VARCHAR(150) NOT NULL UNIQUE,
    description                     TEXT,
    campus_zone                     VARCHAR(100) NOT NULL,
    latitude                        NUMERIC(9, 6),
    longitude                       NUMERIC(9, 6),
    contact_phone                   VARCHAR(30)  NOT NULL,
    bank_name                       VARCHAR(120) NOT NULL,
    bank_account_number             VARCHAR(64)  NOT NULL,
    bank_account_holder             VARCHAR(150) NOT NULL,
    ticket_color                    VARCHAR(32)  NOT NULL DEFAULT 'BLUE',
    is_ordering_paused              BOOLEAN      NOT NULL DEFAULT FALSE,
    reassignment_threshold_minutes  INTEGER      NOT NULL DEFAULT 45 CHECK (reassignment_threshold_minutes > 0),
    verification_status             lounge_verification_status_enum NOT NULL DEFAULT 'PENDING_ONBOARDING',
    verified_by_admin_id            UUID REFERENCES users(user_id) ON DELETE SET NULL,
    verified_at                     TIMESTAMPTZ,
    created_at                      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at                      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lounges_status ON lounges(verification_status, is_ordering_paused);

CREATE TABLE lounge_staff (
    lounge_staff_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lounge_id       UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    staff_role      role_code_enum NOT NULL CHECK (
                        staff_role IN ('LOUNGE_OWNER', 'LOUNGE_MANAGER', 'RECEPTIONIST', 'DELIVERY_PERSONNEL')
                    ),
    can_approve_price_change BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    hired_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_lounge_staff_role UNIQUE (lounge_id, user_id, staff_role)
);

CREATE INDEX idx_lounge_staff_lounge ON lounge_staff(lounge_id, staff_role) WHERE is_active = TRUE;

-- ----------------------------------------------------------------------------
-- 6. MENU ITEMS
-- ----------------------------------------------------------------------------

CREATE TABLE menu_items (
    menu_item_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lounge_id           UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE CASCADE,
    name                VARCHAR(150) NOT NULL,
    description         TEXT,
    category            VARCHAR(80)  NOT NULL,
    price_etb           NUMERIC(10, 2) NOT NULL CHECK (price_etb > 0),
    pending_price_etb   NUMERIC(10, 2) CHECK (pending_price_etb IS NULL OR pending_price_etb > 0),
    price_change_approved_by UUID REFERENCES lounge_staff(lounge_staff_id) ON DELETE SET NULL,
    image_object_key    TEXT,
    is_available        BOOLEAN NOT NULL DEFAULT TRUE,
    prep_time_minutes   SMALLINT NOT NULL DEFAULT 15 CHECK (prep_time_minutes > 0),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_menu_item_lounge UNIQUE (menu_item_id, lounge_id)
);

CREATE INDEX idx_menu_items_lounge_avail ON menu_items(lounge_id, is_available, category);

-- ----------------------------------------------------------------------------
-- 20. SAVED LOCATIONS & 21. STUDENT FAVORITES
-- ----------------------------------------------------------------------------

CREATE TABLE saved_locations (
    saved_location_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id          UUID NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    label               VARCHAR(80)  NOT NULL,
    building_or_block   VARCHAR(120) NOT NULL,
    room_or_landmark    VARCHAR(150),
    latitude            NUMERIC(9, 6),
    longitude           NUMERIC(9, 6),
    is_default          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_saved_locations_student ON saved_locations(student_id);

CREATE TABLE student_favorites (
    favorite_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id      UUID NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    lounge_id       UUID REFERENCES lounges(lounge_id) ON DELETE CASCADE,
    menu_item_id    UUID REFERENCES menu_items(menu_item_id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_favorite_target CHECK (
        (lounge_id IS NOT NULL AND menu_item_id IS NULL) OR
        (lounge_id IS NULL AND menu_item_id IS NOT NULL)
    ),
    CONSTRAINT uq_fav_lounge UNIQUE (student_id, lounge_id),
    CONSTRAINT uq_fav_item UNIQUE (student_id, menu_item_id)
);

-- ----------------------------------------------------------------------------
-- 7. CARTS & 8. CART ITEMS (Single-Lounge Enforcement)
-- ----------------------------------------------------------------------------

CREATE TABLE carts (
    cart_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id  UUID NOT NULL UNIQUE REFERENCES students(student_id) ON DELETE CASCADE,
    lounge_id   UUID REFERENCES lounges(lounge_id) ON DELETE SET NULL,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cart_lounge UNIQUE (cart_id, lounge_id)
);

CREATE TABLE cart_items (
    cart_item_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id         UUID NOT NULL,
    lounge_id       UUID NOT NULL,
    menu_item_id    UUID NOT NULL,
    quantity        INTEGER NOT NULL CHECK (quantity > 0),
    added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_cart_item_cart_lounge
        FOREIGN KEY (cart_id, lounge_id) REFERENCES carts(cart_id, lounge_id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_item_menu_lounge
        FOREIGN KEY (menu_item_id, lounge_id) REFERENCES menu_items(menu_item_id, lounge_id) ON DELETE CASCADE,
    CONSTRAINT uq_cart_menu_item UNIQUE (cart_id, menu_item_id)
);

-- ----------------------------------------------------------------------------
-- 13. SUBSCRIPTIONS & 14. SUBSCRIPTION PAYMENTS (30 ETB / Ethiopian Month)
-- ----------------------------------------------------------------------------

CREATE TABLE subscriptions (
    subscription_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id          UUID NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    ethiopian_year      SMALLINT NOT NULL CHECK (ethiopian_year >= 2015),
    ethiopian_month     SMALLINT NOT NULL CHECK (ethiopian_month BETWEEN 1 AND 13), -- 13 = Pagume
    monthly_fee_etb     NUMERIC(10, 2) NOT NULL DEFAULT 30.00 CHECK (monthly_fee_etb = 30.00),
    starts_at           DATE NOT NULL,
    ends_at             DATE NOT NULL,
    status              subscription_status_enum NOT NULL DEFAULT 'PENDING_PAYMENT',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_sub_dates CHECK (ends_at >= starts_at),
    CONSTRAINT uq_student_eth_month UNIQUE (student_id, ethiopian_year, ethiopian_month)
);

CREATE INDEX idx_subscriptions_student_status ON subscriptions(student_id, status);

CREATE TABLE subscription_payments (
    subscription_payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id         UUID NOT NULL REFERENCES subscriptions(subscription_id) ON DELETE CASCADE,
    student_id              UUID NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    amount_etb              NUMERIC(10, 2) NOT NULL DEFAULT 30.00 CHECK (amount_etb = 30.00),
    transaction_reference   VARCHAR(120) NOT NULL,
    receipt_image_key       TEXT NOT NULL,
    verification_status     payment_verification_status_enum NOT NULL DEFAULT 'PENDING_VERIFICATION',
    verified_by_finance_id  UUID REFERENCES users(user_id) ON DELETE SET NULL,
    verified_at             TIMESTAMPTZ,
    rejection_reason        TEXT,
    submitted_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sub_payments_status ON subscription_payments(verification_status);

-- ----------------------------------------------------------------------------
-- 15. DELIVERY BATCHES
-- ----------------------------------------------------------------------------

CREATE TABLE delivery_batches (
    delivery_batch_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lounge_id           UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE CASCADE,
    batch_code          VARCHAR(40) NOT NULL UNIQUE,
    target_min_orders   SMALLINT NOT NULL DEFAULT 10 CHECK (target_min_orders >= 1),
    target_max_orders   SMALLINT NOT NULL DEFAULT 20 CHECK (target_max_orders >= target_min_orders),
    status              batch_status_enum NOT NULL DEFAULT 'OPEN',
    created_by_staff_id UUID REFERENCES lounge_staff(lounge_staff_id) ON DELETE SET NULL,
    assigned_driver_id  UUID REFERENCES lounge_staff(lounge_staff_id) ON DELETE SET NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    dispatched_at       TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ
);

CREATE INDEX idx_delivery_batches_lounge_status ON delivery_batches(lounge_id, status);

-- ----------------------------------------------------------------------------
-- 9. ORDERS & 10. ORDER LINES
-- ----------------------------------------------------------------------------

CREATE TABLE orders (
    order_id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number                VARCHAR(40) NOT NULL UNIQUE,
    lounge_id                   UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE RESTRICT,
    student_id                  UUID REFERENCES students(student_id) ON DELETE RESTRICT, -- NULL allowed only for anonymous POS walk-in
    subscription_id             UUID REFERENCES subscriptions(subscription_id) ON DELETE RESTRICT,
    order_channel               order_channel_enum NOT NULL DEFAULT 'ONLINE_APP',
    fulfillment_type            fulfillment_type_enum NOT NULL,
    status                      order_status_enum NOT NULL DEFAULT 'PENDING_ACCEPTANCE',
    payment_status              payment_verification_status_enum NOT NULL DEFAULT 'UNPAID',
    subtotal_etb                NUMERIC(10, 2) NOT NULL CHECK (subtotal_etb >= 0),
    delivery_fee_etb            NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (delivery_fee_etb >= 0),
    total_etb                   NUMERIC(10, 2) NOT NULL CHECK (total_etb >= 0),
    saved_location_id           UUID REFERENCES saved_locations(saved_location_id) ON DELETE SET NULL,
    delivery_location_snapshot  TEXT,
    pickup_verification_code    VARCHAR(20),
    created_by_staff_id         UUID REFERENCES lounge_staff(lounge_staff_id) ON DELETE SET NULL,
    accepted_by_staff_id        UUID REFERENCES lounge_staff(lounge_staff_id) ON DELETE SET NULL,
    accepted_at                 TIMESTAMPTZ,
    ready_at                    TIMESTAMPTZ,
    completed_at                TIMESTAMPTZ,
    rejection_reason            TEXT,
    delivery_batch_id           UUID REFERENCES delivery_batches(delivery_batch_id) ON DELETE SET NULL,
    reassigned_from_order_id    UUID REFERENCES orders(order_id) ON DELETE SET NULL,
    reassignment_reason         TEXT,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_online_order_requires_student_and_sub CHECK (
        order_channel = 'POS_WALKIN' OR (student_id IS NOT NULL AND subscription_id IS NOT NULL)
    ),
    CONSTRAINT chk_delivery_requires_location CHECK (
        fulfillment_type = 'PICKUP' OR delivery_location_snapshot IS NOT NULL OR saved_location_id IS NOT NULL
    )
);

CREATE INDEX idx_orders_lounge_status ON orders(lounge_id, status, created_at);
CREATE INDEX idx_orders_student ON orders(student_id, created_at DESC);
CREATE INDEX idx_orders_batch ON orders(delivery_batch_id);

CREATE TABLE order_lines (
    order_line_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id            UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    menu_item_id        UUID NOT NULL REFERENCES menu_items(menu_item_id) ON DELETE RESTRICT,
    item_name_snapshot  VARCHAR(150) NOT NULL,
    unit_price_etb      NUMERIC(10, 2) NOT NULL CHECK (unit_price_etb > 0),
    quantity            INTEGER NOT NULL CHECK (quantity > 0),
    line_total_etb      NUMERIC(10, 2) GENERATED ALWAYS AS (unit_price_etb * quantity) STORED
);

CREATE INDEX idx_order_lines_order ON order_lines(order_id);

-- ----------------------------------------------------------------------------
-- 11. KITCHEN TICKETS (Lounge color + 001..100, unique among active tickets)
-- ----------------------------------------------------------------------------

CREATE TABLE kitchen_tickets (
    kitchen_ticket_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id            UUID NOT NULL UNIQUE REFERENCES orders(order_id) ON DELETE CASCADE,
    lounge_id           UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE CASCADE,
    ticket_color        VARCHAR(32) NOT NULL,
    ticket_number       SMALLINT NOT NULL CHECK (ticket_number BETWEEN 1 AND 100),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    issued_by_staff_id  UUID NOT NULL REFERENCES lounge_staff(lounge_staff_id) ON DELETE RESTRICT,
    issued_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    printed_at          TIMESTAMPTZ,
    closed_at           TIMESTAMPTZ
);

-- Rule 12: Ticket identifiers must not be duplicated among active tickets within the same lounge
CREATE UNIQUE INDEX uq_active_kitchen_ticket_per_lounge
    ON kitchen_tickets (lounge_id, ticket_color, ticket_number)
    WHERE is_active = TRUE;

-- ----------------------------------------------------------------------------
-- 12. PAYMENT RECEIPTS (Direct Student -> Lounge Transfer Evidence)
-- ----------------------------------------------------------------------------

CREATE TABLE payment_receipts (
    payment_receipt_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    student_id              UUID REFERENCES students(student_id) ON DELETE SET NULL,
    lounge_id               UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE RESTRICT,
    amount_claimed_etb      NUMERIC(10, 2) NOT NULL CHECK (amount_claimed_etb > 0),
    bank_reference_number   VARCHAR(120) NOT NULL,
    receipt_image_key       TEXT,
    verification_status     payment_verification_status_enum NOT NULL DEFAULT 'PENDING_VERIFICATION',
    verified_by_staff_id    UUID REFERENCES lounge_staff(lounge_staff_id) ON DELETE SET NULL,
    verified_at             TIMESTAMPTZ,
    rejection_notes         TEXT,
    submitted_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payment_receipts_order ON payment_receipts(order_id, verification_status);

-- ----------------------------------------------------------------------------
-- 16. DELIVERY ASSIGNMENTS (Dual Confirmation)
-- ----------------------------------------------------------------------------

CREATE TABLE delivery_assignments (
    delivery_assignment_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_batch_id           UUID NOT NULL REFERENCES delivery_batches(delivery_batch_id) ON DELETE CASCADE,
    order_id                    UUID NOT NULL UNIQUE REFERENCES orders(order_id) ON DELETE CASCADE,
    delivery_staff_id           UUID NOT NULL REFERENCES lounge_staff(lounge_staff_id) ON DELETE RESTRICT,
    sequence_in_batch           SMALLINT NOT NULL CHECK (sequence_in_batch > 0),
    assignment_status           delivery_assignment_status_enum NOT NULL DEFAULT 'ASSIGNED',
    payment_status_confirmed_at TIMESTAMPTZ,
    picked_up_at                TIMESTAMPTZ,
    delivery_person_confirmed_at TIMESTAMPTZ,
    student_confirmed_at        TIMESTAMPTZ,
    delivered_at                TIMESTAMPTZ,
    notes                       TEXT,
    CONSTRAINT uq_batch_sequence UNIQUE (delivery_batch_id, sequence_in_batch)
);

CREATE INDEX idx_delivery_assign_staff ON delivery_assignments(delivery_staff_id, assignment_status);

-- ----------------------------------------------------------------------------
-- 17. REVIEWS & 18. COMPLAINTS (Linked to Completed/Delivered Orders)
-- ----------------------------------------------------------------------------

CREATE TABLE reviews (
    review_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id    UUID NOT NULL UNIQUE REFERENCES orders(order_id) ON DELETE CASCADE,
    student_id  UUID NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    lounge_id   UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE CASCADE,
    rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE complaints (
    complaint_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    student_id              UUID NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    lounge_id               UUID NOT NULL REFERENCES lounges(lounge_id) ON DELETE CASCADE,
    category                VARCHAR(80) NOT NULL,
    description             TEXT NOT NULL,
    status                  complaint_status_enum NOT NULL DEFAULT 'OPEN',
    reviewed_by_staff_id    UUID REFERENCES lounge_staff(lounge_staff_id) ON DELETE SET NULL,
    resolution_notes        TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at             TIMESTAMPTZ
);

CREATE INDEX idx_complaints_lounge_status ON complaints(lounge_id, status);

-- ----------------------------------------------------------------------------
-- 24. SUPPORT TICKETS
-- ----------------------------------------------------------------------------

CREATE TABLE support_tickets (
    support_ticket_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by_user_id  UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    complaint_id        UUID REFERENCES complaints(complaint_id) ON DELETE SET NULL,
    assigned_admin_id   UUID REFERENCES users(user_id) ON DELETE SET NULL,
    subject             VARCHAR(200) NOT NULL,
    description         TEXT NOT NULL,
    priority            VARCHAR(20) NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
    status              support_ticket_status_enum NOT NULL DEFAULT 'OPEN',
    resolution_summary  TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at         TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 19. NOTIFICATIONS
-- ----------------------------------------------------------------------------

CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    channel         notification_channel_enum NOT NULL DEFAULT 'IN_APP',
    title           VARCHAR(160) NOT NULL,
    body            TEXT NOT NULL,
    reference_type  VARCHAR(60),
    reference_id    UUID,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at         TIMESTAMPTZ
);

CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read, sent_at DESC);

-- ----------------------------------------------------------------------------
-- 22. FINANCIAL LEDGER (Non-Escrow Reporting & Subscription/Commission Ledger)
-- ----------------------------------------------------------------------------

CREATE TABLE financial_ledger (
    ledger_entry_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_type              ledger_entry_type_enum NOT NULL,
    lounge_id               UUID REFERENCES lounges(lounge_id) ON DELETE RESTRICT,
    order_id                UUID REFERENCES orders(order_id) ON DELETE RESTRICT,
    subscription_payment_id UUID REFERENCES subscription_payments(subscription_payment_id) ON DELETE RESTRICT,
    amount_etb              NUMERIC(12, 2) NOT NULL CHECK (amount_etb >= 0),
    holds_escrow            BOOLEAN NOT NULL DEFAULT FALSE CHECK (holds_escrow = FALSE),
    recorded_by_user_id     UUID REFERENCES users(user_id) ON DELETE SET NULL,
    description             TEXT NOT NULL,
    recorded_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_financial_ledger_type_date ON financial_ledger(entry_type, recorded_at DESC);

-- ----------------------------------------------------------------------------
-- 23. AUDIT LOGS
-- ----------------------------------------------------------------------------

CREATE TABLE audit_logs (
    audit_log_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id   UUID REFERENCES users(user_id) ON DELETE SET NULL,
    actor_role      role_code_enum,
    action          VARCHAR(120) NOT NULL,
    entity_type     VARCHAR(80)  NOT NULL,
    entity_id       UUID,
    previous_state  JSONB,
    new_state       JSONB,
    ip_address      INET,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_user_id, created_at DESC);
