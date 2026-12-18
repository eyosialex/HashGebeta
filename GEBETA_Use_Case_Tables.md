# #GEBETA — Modular Use Case Specification Tables (10 Functional Modules)

Prepared for: Software Engineering Project — Addis Ababa Science and Technology University (AASTU)

Each module below has its own standalone diagram and table so there is no visual overlap and each subsystem can be edited independently.

## Table 3.1: Account Module

User registration, authentication, profile access, and real-time notification delivery across all eight platform roles.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-ACC-01` | **Register Student Account** | Student | Enforces 1 account per unique university student ID (Rule 1). | None |
| `UC-ACC-02` | **Log In & Authenticate (RBAC)** | All 8 Actors | Authenticates credentials and issues role-scoped JWT session. | Registered account |
| `UC-ACC-03` | **Receive Notifications** | Student, Receptionist, Delivery Personnel | Delivers order, payment, and batch alerts via In-App, Web Push, and Telegram Bot. | Active session / chat link |

## Table 3.2: Discovery Module

Campus lounge discovery, interactive map view, menu searching, favorites, and saved delivery locations (allowed without an active subscription).

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-DIS-01` | **Browse Lounges & Map View** | Student | Displays verified campus lounges, campus zone, and pause status. | None (Rule 6) |
| `UC-DIS-02` | **Search Food & View Menus** | Student | Searches food items across lounges and views prices and availability. | None (Rule 6) |
| `UC-DIS-03` | **Manage Favorites** | Student | Bookmarks preferred campus lounges and menu items. | Logged-in Student |
| `UC-DIS-04` | **Manage Saved Delivery Locations** | Student | Creates, updates, and sets default AASTU dormitory/block locations. | Logged-in Student |

## Table 3.3: Ordering Module

Shopping cart management, single-lounge enforcement, pickup/delivery checkout, subscription gating, and order tracking.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-ORD-01` | **Manage Shopping Cart** | Student | Adds/removes items; <<include>> Enforce Single-Lounge Cart (Rule 2). | Logged-in Student |
| `UC-ORD-02` | **Place Pickup Order** | Student | Submits pickup order; <<include>> Validate Active Subscription (Rule 5). | Active subscription & non-empty cart |
| `UC-ORD-03` | **Place Delivery Order** | Student | Submits delivery order with location; <<include>> Validate Active Subscription. | Active subscription & saved location |
| `UC-ORD-04` | **Track Order & View History** | Student | Displays real-time status transitions across the 7 delivery stages and past orders. | Logged-in Student |

## Table 3.4: POS (Point of Sale) Module

Front-counter order acceptance/rejection, walk-in POS order creation, ordering pause controls, and customer pickup confirmation.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-POS-01` | **Accept or Reject Online Order** | Receptionist | Reviews online order; acceptance <<include>> Assign Kitchen Ticket (Rule 13). | Order in PENDING_ACCEPTANCE |
| `UC-POS-02` | **Create POS Walk-in Order** | Receptionist | Creates counter walk-in order directly on POS (Rule 14). | Lounge ordering active |
| `UC-POS-03` | **Pause / Resume Lounge Ordering** | Receptionist | Temporarily halts or re-opens incoming online orders during peak load. | Authorized Receptionist |
| `UC-POS-04` | **Confirm Customer Pickup** | Receptionist | Verifies student pickup proof and closes order as COMPLETED_PICKUP. | Order in READY_FOR_PICKUP |

## Table 3.5: Kitchen Module

Kitchen ticket lifecycle, thermal ticket printing, food preparation tracking, item availability, and uncollected food reassignment.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-KIT-01` | **Assign Unique Kitchen Ticket** | Receptionist | Generates lounge color + 001..100 unique among active tickets (Rules 11–13). | Order accepted |
| `UC-KIT-02` | **Print Kitchen Ticket** | Receptionist | Prints ticket to local ESC/POS thermal printer; <<extend>> Assign Kitchen Ticket. | Ticket assigned |
| `UC-KIT-03` | **Update Preparation Status** | Receptionist | Moves ticket through PREPARING to READY_FOR_PICKUP / READY_FOR_DELIVERY. | Payment verified |
| `UC-KIT-04` | **Manage Food Availability** | Receptionist, Lounge Manager | Toggles menu item availability when stock runs out. | Authorized lounge staff |
| `UC-KIT-05` | **Reassign Uncollected Food** | Lounge Manager | Reassigns expired uncollected food without altering original financial records (Rules 15–16). | Uncollected past threshold |

## Table 3.6: Payment & Subscription Module

Direct student-to-lounge order transfer verification (non-escrow) and separate 30 ETB Ethiopian-calendar monthly student subscriptions.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-PAY-01` | **Upload Order Payment Receipt** | Student | Uploads bank transfer reference/image for direct lounge bank transfer (Rules 7–9). | Order accepted |
| `UC-PAY-02` | **Verify Order Payment Receipt** | Receptionist | Manually inspects proof, updates status, and <<include>> Record Audit Log (Rule 10). | Receipt uploaded |
| `UC-PAY-03` | **Resolve Invalid Payment Proof** | Student, Receptionist | <<extend>> Verify Order Payment Receipt for re-upload or timeout cancellation. | Receipt marked INVALID_REJECTED |
| `UC-PAY-04` | **Manage Monthly Subscription** | Student | Submits 30 ETB payment proof per Ethiopian calendar month including Pagume (Rules 3–4). | Registered Student |
| `UC-PAY-05` | **Verify Subscription Payment** | Finance Administrator | Approves subscription proof, activates subscription, and updates Financial Ledger. | Pending subscription payment |

## Table 3.7: Delivery Module

Chronological batching of ready delivery orders, driver assignment, restricted data access, payment status check, and dual delivery confirmation.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-DEL-01` | **Group Ready Orders into Batches** | Lounge Manager | Groups chronologically ordered READY_FOR_DELIVERY orders targeting 10–20 (Rules 17–18). | Ready delivery orders exist |
| `UC-DEL-02` | **Assign Delivery Personnel** | Lounge Manager | Assigns batch to driver; <<include>> Group Ready Orders into Batches. | Open delivery batch |
| `UC-DEL-03` | **View Permitted Delivery Details** | Delivery Personnel | Views delivery location and restricted student contact info only (Rule 19). | Assigned batch |
| `UC-DEL-04` | **Confirm Payment Status & Deliver** | Delivery Personnel | Confirms receptionist-verified payment status (Stage 5) and marks Out for Delivery (Stage 6). | Order payment VERIFIED |
| `UC-DEL-05` | **Confirm Delivery Completion** | Delivery Personnel, Student | Requires both driver and student confirmations before marking DELIVERED (Rule 20). | Order Out for Delivery |

## Table 3.8: Lounge Management Module

Lounge profile and bank account administration, staff account provisioning, menu/price governance, and lounge reporting.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-LNG-01` | **Manage Lounge Profile & Bank Account** | Lounge Owner | Updates lounge details, ticket color, and direct transfer bank account info. | Verified Lounge |
| `UC-LNG-02` | **Manage Lounge Staff Accounts** | Lounge Owner, Lounge Manager | Creates and manages Receptionist, Manager, and Delivery Personnel accounts. | Verified Lounge |
| `UC-LNG-03` | **Manage Menus & Price Changes** | Lounge Manager, Lounge Owner | Adds/edits menu items and requests/approves menu price updates per permissions. | Authorized role |
| `UC-LNG-04` | **View Lounge Reports & Analytics** | Lounge Owner, Lounge Manager | Reviews lounge order volume, direct sales summaries, and operational KPIs. | Verified Lounge |

## Table 3.9: Feedback & Support Module

Post-completion student reviews, order complaints, lounge-level review, and escalated support dispute resolution.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-FDB-01` | **Submit Order Review** | Student | Submits 1–5 star rating and comment linked to a completed order (Rule 22). | Order DELIVERED / COMPLETED |
| `UC-FDB-02` | **Submit Order Complaint** | Student | Files complaint against a completed/delivered order (Rule 22). | Order DELIVERED / COMPLETED |
| `UC-FDB-03` | **Review Lounge Complaints** | Lounge Manager, Support Admin | Investigates student complaints and records lounge resolution notes. | Open complaint |
| `UC-FDB-04` | **Manage Support Tickets & Disputes** | Support Administrator | Handles escalated disputes; <<extend>> Submit Order Complaint. | Escalated complaint / ticket |

## Table 3.10: Admin Dashboard Module

Platform-wide lounge onboarding, user governance, system settings, non-escrow financial ledger oversight, and immutable audit logging.

| UC ID | Use Case Name | Actors | Description & Business Rules | Precondition |
| :--- | :--- | :--- | :--- | :--- |
| `UC-ADM-01` | **Onboard & Verify Lounges** | Super-Admin | Reviews and verifies new campus lounge registrations; <<include>> Record Audit Log. | Pending lounge registration |
| `UC-ADM-02` | **Manage Users & Student Accounts** | Super-Admin | Activates, suspends, or audits platform user and student accounts. | Super-Admin session |
| `UC-ADM-03` | **Configure Settings & View Statistics** | Super-Admin | Manages platform parameters, reassignment defaults, and system-wide analytics. | Super-Admin session |
| `UC-ADM-04` | **Inspect Financial Ledger** | Super-Admin, Finance Admin | Audits subscription revenue, commission accruals, and direct-order reports (non-escrow). | Admin / Finance session |
| `UC-ADM-05` | **Record Audit Log** | System (Triggered by Admins/Staff) | Captures immutable actor, role, action, entity, and before/after state (Rule 21). | Financial or admin action |
