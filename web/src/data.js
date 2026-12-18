export const GEBETA_DATA = {
  meta: {
    title: "#GEBETA Campus Lounge Management & Food Ordering System",
    subtitle: "Version 1.0 Progressive Web App (PWA) â€” SRS & System Architecture Explorer",
    institution: "Addis Ababa Science and Technology University (AASTU)",
    definitions: [
      { term: "PWA", desc: "Progressive Web App â€” responsive mobile-first web application without native app dependencies." },
      { term: "POS", desc: "Point of Sale â€” counter walk-in ordering & ticket printing terminal for Receptionists." },
      { term: "RBAC", desc: "Role-Based Access Control â€” strict middleware permission enforcement across 8 user roles." },
      { term: "ETB", desc: "Ethiopian Birr â€” currency for direct lounge transfers and 30 ETB/month subscriptions." },
      { term: "SRS", desc: "Software Requirements Specification â€” IEEE standard functional, non-functional & data baseline." },
      { term: "AASTU", desc: "Addis Ababa Science and Technology University â€” single-campus scope for Version 1.0." },
      { term: "Pagume", desc: "The 13th month in the Ethiopian Calendar (5 or 6 days), supported by subscription billing." },
      { term: "Ethiopian Calendar", desc: "Ge'ez calendar comprising 12 months of 30 days plus Pagume." },
    ],
  },

  actors: [
    {
      name: "Student",
      badge: "End-User",
      color: "#2563EB",
      summary: "Places pickup/delivery orders, manages subscriptions, searches foods, and reviews lounges.",
      responsibilities: [
        "Register with unique university ID (ETSXXXX/XX) and log in across allowed devices.",
        "Browse campus lounges (grid + interactive map) and search food globally without subscription.",
        "Maintain single-lounge cart, saved delivery locations, and favorites.",
        "Pay lounge bank account directly and upload receipt proof (or present physical receipt for pickup).",
        "Manage 30 ETB/Ethiopian-month subscription (up to 360 ETB/year), track orders, dual-confirm delivery, and submit reviews/complaints."
      ],
      constraints: "One account per ETSXXXX/XX ID; active subscription required to place new orders; single-lounge cart only."
    },
    {
      name: "Lounge Owner",
      badge: "Business Owner",
      color: "#7C3AED",
      summary: "Financial oversight, bank account management, and employee account creation.",
      responsibilities: [
        "Exclusively modify lounge bank account details for direct student transfers.",
        "Create and manage authorized lounge staff accounts (Receptionist, Manager, Delivery Personnel).",
        "View 6 key financial figures (Total Order Value, Confirmed Payments, Completed Revenue, Cancelled Value, Commission Owed, Outstanding Balance).",
        "Inspect analytics: best-selling items, peak hours, revenue trends, ratings, and cancellation stats."
      ],
      constraints: "Can own multiple lounges; multiple owners supported per lounge; cannot alter immutable audit logs."
    },
    {
      name: "Lounge Manager",
      badge: "Operations Lead",
      color: "#0891B2",
      summary: "Operational supervision, menu price modification approvals, delivery assignment, batch wait adjustments, and first-line complaint resolution.",
      responsibilities: [
        "Manage daily lounge operations, menus, and employee accounts.",
        "Approve menu price change requests (preserving historical prices on past orders).",
        "Assign delivery personnel to chronological batches (10â€“20 orders) and adjust wait times within Super-Admin limits.",
        "Handle first-line investigation and resolution of missing/incorrect food complaints."
      ],
      constraints: "Batching strictly limited to READY_FOR_DELIVERY orders; reassignment never alters financial audit records."
    },
    {
      name: "Receptionist",
      badge: "Front Counter & POS",
      color: "#059669",
      summary: "Order acceptance/rejection, counter POS entry, manual payment receipt check, kitchen ticket color/number assignment, preparation status updates, and lounge pause/reopen toggling.",
      responsibilities: [
        "Accept or reject online orders; acceptance triggers unique Kitchen Ticket (Color + 001â€“100).",
        "Log walk-in POS counter orders in <= 15 seconds (cash/bank).",
        "Manually inspect uploaded payment proofs and mark payment verified.",
        "Toggle item in-stock/out-of-stock, control physical thermal ticket printing, pause/resume ordering, confirm pickup, and initiate prepared food reassignment after 2-hour threshold."
      ],
      constraints: "Sole lounge authority for manual payment receipt verification; duplicate active Color+Number blocked."
    },
    {
      name: "Delivery Personnel",
      badge: "Campus Courier",
      color: "#D97706",
      summary: "Order delivery fulfillment, 10â€“20 chronological batch trips, stage 5 payment verification confirmation, and dual delivery confirmation.",
      responsibilities: [
        "View assigned chronological batches with masked student privacy view.",
        "Confirm receptionist-verified payment status at Stage 5 before pickup.",
        "Mark Stage 6 Picked Up / Out for Delivery and deliver across AASTU campus.",
        "Submit driver delivery confirmation (Stage 7 requires both driver and student confirmation); wait configured duration before returning undelivered food."
      ],
      constraints: "Restricted student data: sees ONLY Order Number, Student Phone Number, and Delivery Location."
    },
    {
      name: "Super-Admin",
      badge: "Platform Governance",
      color: "#DC2626",
      summary: "Platform onboarding, map coordinate placement, administrative user management, platform statistics, default configuration parameters, and student account suspension.",
      responsibilities: [
        "Manually onboard lounges, create Lounge Owner accounts, verify lounges, and set campus map coordinates.",
        "Hide lounges from search without changing operational status; apply temporary/permanent student suspensions.",
        "Configure global platform defaults (batch wait limits, device limits, reassignment timer).",
        "View platform-wide statistics and inspect detailed transactions."
      ],
      constraints: "All administrative actions recorded in immutable audit logs."
    },
    {
      name: "Finance Administrator",
      badge: "Subscriptions & Ledger",
      color: "#4F46E5",
      summary: "Student subscription payment verification and Ethiopian calendar ledger oversight.",
      responsibilities: [
        "Manually verify 30 ETB/month (or up to 360 ETB/year) student subscription bank receipts.",
        "Manage Ethiopian calendar subscription records including Pagume.",
        "Monitor platform commission accruals and offline settlement ledger balances."
      ],
      constraints: "Verifies platform subscription payments only; #GEBETA holds zero lounge order escrow."
    },
    {
      name: "Support Administrator",
      badge: "Dispute Resolution",
      color: "#0D9488",
      summary: "Unresolved dispute resolution and student support ticket handling via Support Dashboard.",
      responsibilities: [
        "Handle escalated order disputes that Lounge Managers could not resolve.",
        "Assist students with manual password recovery in Version 1.0.",
        "Review lounge misconduct/poor service reports without automatic suspensions."
      ],
      constraints: "Order problem reporting enabled exclusively on completed orders."
    }
  ],

  diagrams: [
    {
      id: "fig-1",
      figure: "Figure 1",
      category: "Use Case",
      title: "System Use Case Overview (10 Functional Modules & 8 Actors)",
      image: "assets/diagrams/01_use_case_diagram.svg",
      puml: "plantuml/01_use_case_diagram.puml",
      summary: "Clean top-level architectural map dividing #GEBETA into 10 non-overlapping modules (Account, Discovery, Ordering, POS, Kitchen, Payment, Delivery, Lounge, Feedback, Admin Dashboard) connected to all 8 actors.",
      highlights: [
        "Zero tangled crossing lines by grouping capabilities into 10 clean subsystem nodes.",
        "Shows <<include>> dependencies between Ordering -> Active Subscription and POS -> Kitchen Ticket.",
        "Strict system boundary separating actors from database entities."
      ]
    },
    {
      id: "fig-1a",
      figure: "Figure 1a",
      category: "Use Case",
      title: "Use Case Breakdown Part A â€” Core Ordering & Counter Operations",
      image: "assets/diagrams/01a_use_case_core_operations.svg",
      puml: "plantuml/01a_use_case_core_operations.puml",
      summary: "Detailed use cases covering Account, Discovery, Ordering, POS, Kitchen, and Payment/Subscription across Student, Receptionist, Lounge Manager, and Finance Administrator.",
      highlights: [
        "Manage Shopping Cart <<include>> Enforce Single-Lounge Cart (BR-002).",
        "Place Pickup/Delivery Order <<include>> Validate Active Subscription (BR-009).",
        "Accept/Reject Online Order <<include>> Assign & Print Kitchen Ticket (BR-005)."
      ]
    },
    {
      id: "fig-1b",
      figure: "Figure 1b",
      category: "Use Case",
      title: "Use Case Breakdown Part B â€” Delivery, Lounge & Governance",
      image: "assets/diagrams/01b_use_case_delivery_admin.svg",
      puml: "plantuml/01b_use_case_delivery_admin.puml",
      summary: "Detailed use cases covering Delivery Batching, Lounge Management, Feedback/Disputes, and Admin Dashboard governance.",
      highlights: [
        "Assign Delivery Personnel <<include>> Chronological Batches (10-20 ready orders).",
        "Manage Support Tickets <<extend>> Submit Order Complaint (FR-FRD-003).",
        "Onboard Lounges & Inspect Financial Ledger <<include>> Record Audit Logs."
      ]
    },
    {
      id: "fig-2",
      figure: "Figure 2",
      category: "Behavioral",
      title: "UML Activity Diagram â€” End-to-End Order Placement & Fulfillment",
      image: "assets/diagrams/02_activity_diagram.svg",
      puml: "plantuml/02_activity_diagram.puml",
      summary: "Six-swimlane workflow (Student, #GEBETA System, Receptionist, Lounge Kitchen, Lounge Manager, Delivery Personnel) tracing every decision gate from login to pickup or dual-confirmed delivery.",
      highlights: [
        "Subscription Gate: inactive blocks ordering (30 ETB renewal prompt) while preserving menu browsing.",
        "Direct Bank Transfer + Manual Receptionist Verification with retry/cancel resolution loop.",
        "Branching into Pickup (Receptionist confirms pickup) vs. Delivery (10-20 chronological batching + dual confirmation)."
      ]
    },
    {
      id: "fig-3",
      figure: "Figure 3",
      category: "Behavioral",
      title: "UML Sequence Diagram â€” Core System & Delivery Order Lifecycle",
      image: "assets/diagrams/03_sequence_diagram.svg",
      puml: "plantuml/03_sequence_diagram.puml",
      summary: "Runtime message exchange across 12 lifelines showing synchronous REST calls, asynchronous push alerts, alt fragments (accept/reject & valid/invalid receipt), and chronological batch loop.",
      highlights: [
        "Phases 1â€“4 capture the shared core workflow (Auth/Sub, Cart Validation, Acceptance + Ticket, Direct Payment Verification).",
        "Phases 5â€“6 model Delivery batching loop, driver payment-status confirmation, and dual completion.",
        "Explicit non-escrow note: #GEBETA never holds or processes lounge order funds."
      ]
    },
    {
      id: "fig-4",
      figure: "Figure 4",
      category: "Structural",
      title: "UML Class Diagram â€” Domain Model, Inheritance & Multiplicities",
      image: "assets/diagrams/04_class_diagram.svg",
      puml: "plantuml/04_class_diagram.puml",
      summary: "Object-oriented domain design across 5 packages and 29 classes with visibility markers (+, -, #), typed attributes, domain methods, inheritance, composition (*--), and aggregation (o--).",
      highlights: [
        "Inheritance: Abstract User generalized to all 8 actor classes.",
        "Composition (*--): Order *-- OrderLine, Order *-- KitchenTicket, Order *-- PaymentReceipt, Cart *-- CartItem, Lounge *-- MenuItem.",
        "Aggregation (o--): DeliveryBatch '1' o-- '1..20' Order (orders persist independently if batch reorganizes)."
      ]
    },
    {
      id: "fig-5",
      figure: "Figure 5",
      category: "Database",
      title: "Entity Relationship Diagram (ERD) â€” 24 Normalized PostgreSQL Tables",
      image: "assets/diagrams/05_erd_diagram.svg",
      puml: "plantuml/05_erd_diagram.puml",
      summary: "Crow's-foot PostgreSQL schema implementing all domain entities with composite FKs, partial unique active ticket index, non-escrow ledger constraints, and strict payment separation.",
      highlights: [
        "Composite FK (cart_id, lounge_id) & (menu_item_id, lounge_id) enforces single-lounge carts at DB level.",
        "Partial unique index on kitchen_tickets (lounge_id, ticket_color, ticket_number) WHERE is_active = TRUE.",
        "financial_ledger enforces CHECK (holds_escrow = FALSE), cleanly separated from payment_receipts."
      ]
    },
    {
      id: "fig-6",
      figure: "Figure 6",
      category: "Architecture",
      title: "UML Component Diagram â€” 4-Layer Modular Client-Server Architecture",
      image: "assets/diagrams/06_component_diagram.svg",
      puml: "plantuml/06_component_diagram.puml",
      summary: "Four decoupled layers (Client Layer, Backend Layer with 15 domain modules, Data Layer, External Integrations) connected via explicit provided/required interfaces.",
      highlights: [
        "8 role-tailored web clients consume HTTPS / REST API exposed by Backend API.",
        "Receptionist POS Dashboard interfaces directly with Thermal Printer via ESC/POS Print.",
        "PostgreSQL (SQL/TLS), Object Storage (HTTPS), Telegram Bot API, and Web Push (VAPID)."
      ]
    },
    {
      id: "fig-7",
      figure: "Figure 7",
      category: "Architecture",
      title: "UML Deployment Diagram â€” Physical Devices, Hosting & Protocols",
      image: "assets/diagrams/07_deployment_diagram.svg",
      puml: "plantuml/07_deployment_diagram.puml",
      summary: "Cloud-provider-agnostic physical execution topology mapping student smartphones, POS terminals & thermal printers, driver smartphones, admin workstations, hosting nodes, PostgreSQL, and external gateways.",
      highlights: [
        "HTTPS/TLS 1.3 for static PWA shell & REST APIs; WebSockets/SSE with polling fallback for real-time queues.",
        "USB/Bluetooth/Local LAN ESC/POS print stream for physical kitchen tickets.",
        "Private SQL/TCP over TLS to Database Server and HTTPS S3-compatible API to File Storage."
      ]
    }
  ],

  useCaseModules: [
    { name: "1. Account Module", img: "assets/diagrams/uc_01_account.png", desc: "Registration (ETSXXXX/XX), RBAC authentication, multi-device sessions, and Web Push / Telegram notifications.", rows: [
      ["UC-ACC-01", "Register Student Account", "Student", "Enforces 1 account per ETSXXXX/XX university ID (FR-SAM-001, BR-001).", "None"],
      ["UC-ACC-02", "Log In & Authenticate (RBAC)", "All 8 Actors", "Authenticates credentials (bcrypt/Argon2) and issues role-scoped JWT.", "Registered account"],
      ["UC-ACC-03", "Receive Notifications", "Student, Receptionist, Driver", "In-platform notification center + Web Push + optional Telegram Bot.", "Active session / linked chat"]
    ]},
    { name: "2. Discovery Module", img: "assets/diagrams/uc_02_discovery.png", desc: "Grid & interactive campus map discovery, cross-lounge food search, favorites, and saved locations.", rows: [
      ["UC-DIS-01", "Browse Lounges & Campus Map", "Student", "Grid + interactive AASTU map view; works even if subscription expired (FR-DMC-001).", "None"],
      ["UC-DIS-02", "Search Food & View Menus", "Student", "Cross-lounge search returning item, price & lounge; jumps directly to item.", "None"],
      ["UC-DIS-03", "Manage Favorites", "Student", "Bookmark favorite lounges and food items (FR-DMC-004).", "Logged-in Student"],
      ["UC-DIS-04", "Manage Saved Locations", "Student", "Create and select saved dormitory/block delivery locations (FR-DMC-007).", "Logged-in Student"]
    ]},
    { name: "3. Ordering Module", img: "assets/diagrams/uc_03_ordering.png", desc: "Single-lounge cart validation, pickup scheduling / delivery checkout, subscription gate, and live tracking.", rows: [
      ["UC-ORD-01", "Manage Shopping Cart", "Student", "Single-lounge cart enforcement; clear cart required to switch lounges (BR-002).", "Logged-in Student"],
      ["UC-ORD-02", "Place Pickup Order", "Student", "Supports pickup-only scheduling within opening hours; <<include>> Validate Active Sub.", "Active subscription"],
      ["UC-ORD-03", "Place Delivery Order", "Student", "Displays food subtotal + separate lounge delivery fee + prep/delivery ETA.", "Active subscription & location"],
      ["UC-ORD-04", "Track Order & View History", "Student", "Real-time 7-stage tracker (with driver name & phone) and order history.", "Logged-in Student"]
    ]},
    { name: "4. POS Module", img: "assets/diagrams/uc_04_pos.png", desc: "Counter acceptance/rejection, <=15s walk-in POS entry, pause/resume ordering, and pickup confirmation.", rows: [
      ["UC-POS-01", "Accept or Reject Online Order", "Receptionist", "Acceptance <<include>> Assign Kitchen Ticket (001â€“100 + Color); rejection releases pool.", "Order PENDING_ACCEPTANCE"],
      ["UC-POS-02", "Create POS Walk-in Order", "Receptionist", "Fast <=15s counter order entry supporting cash/bank & optional customer info.", "Lounge open"],
      ["UC-POS-03", "Pause / Resume Lounge Ordering", "Receptionist", "Temporarily blocks new online orders during peak load without dropping active ones.", "Receptionist session"],
      ["UC-POS-04", "Confirm Customer Pickup", "Receptionist", "Verifies physical pickup proof and closes order as COMPLETED_PICKUP.", "Order READY_FOR_PICKUP"]
    ]},
    { name: "5. Kitchen Module", img: "assets/diagrams/uc_05_kitchen.png", desc: "Unique active Color+001..100 ticketing, thermal printing, preparation updates, availability, and 2-hour reassignment.", rows: [
      ["UC-KIT-01", "Assign Unique Kitchen Ticket", "Receptionist", "Transactional unique Color + 001..100 per lounge; stops if pool exhausted.", "Order accepted"],
      ["UC-KIT-02", "Print Kitchen Ticket", "Receptionist", "Controls physical thermal printer handoff timing to kitchen staff.", "Ticket assigned"],
      ["UC-KIT-03", "Update Preparation Status", "Receptionist", "Progresses order through Preparing -> Ready; starts automated ready-food timer.", "Payment verified"],
      ["UC-KIT-04", "Manage Food Availability", "Receptionist, Manager", "Real-time in-stock / out-of-stock toggle (FR-LMC-008).", "Authorized staff"],
      ["UC-KIT-05", "Reassign Uncollected Food", "Receptionist, Manager", "After 2h threshold, matches identical items to candidate orders without altering money.", "Timer >= threshold"]
    ]},
    { name: "6. Payment & Subscription Module", img: "assets/diagrams/uc_06_payment.png", desc: "Non-escrow direct lounge bank transfers + manual receipt checks, and 30 ETB/month (360 ETB/year) subscriptions.", rows: [
      ["UC-PAY-01", "Upload Order Payment Receipt", "Student", "Direct transfer to lounge bank account; physical receipt (pickup) or image (delivery).", "Order accepted"],
      ["UC-PAY-02", "Verify Order Payment Receipt", "Receptionist", "Manual inspection & verification; logged to immutable financial audit log.", "Proof uploaded"],
      ["UC-PAY-03", "Resolve Invalid Payment / Refund", "Student, Receptionist", "Re-upload corrected proof or manual student-lounge refund logged in audit trail.", "Rejected / refunded"],
      ["UC-PAY-04", "Manage Monthly Subscription", "Student", "30 ETB/Ethiopian month (incl. Pagume) or advance 360 ETB/year transfer.", "Registered Student"],
      ["UC-PAY-05", "Verify Subscription Payment", "Finance Admin / Super-Admin", "Verifies receipt and activates Ethiopian calendar subscription ledger.", "Sub payment pending"]
    ]},
    { name: "7. Delivery Module", img: "assets/diagrams/uc_07_delivery.png", desc: "Chronological 10-20 batching with max-wait auto-release, masked driver privacy, Stage 5 check, and dual confirmation.", rows: [
      ["UC-DEL-01", "Group Ready Orders into Batches", "Lounge Manager / System", "Chronological 10-20 target; auto-releases <10 when max batch wait time expires.", "Orders READY_FOR_DELIVERY"],
      ["UC-DEL-02", "Assign Delivery Personnel", "Lounge Manager", "Assigns lounge-managed drivers to concurrent active batches.", "Batch created"],
      ["UC-DEL-03", "View Masked Delivery Details", "Delivery Personnel", "Sees ONLY Order Number, Student Phone Number, and Delivery Location (BR-011).", "Assigned batch"],
      ["UC-DEL-04", "Confirm Payment Status & Deliver", "Delivery Personnel", "Stage 5 Payment Status Confirmed -> Stage 6 Picked Up / Out for Delivery.", "Payment VERIFIED"],
      ["UC-DEL-05", "Dual Delivery Confirmation", "Delivery Personnel, Student", "Requires both driver status update and student receipt confirmation -> Stage 7 Delivered.", "Out for Delivery"]
    ]},
    { name: "8. Lounge Management Module", img: "assets/diagrams/uc_08_lounge.png", desc: "Lounge bank details (Owner only), RBAC staff creation, menu/portion management, price approvals, and 6-figure financial reports.", rows: [
      ["UC-LNG-01", "Manage Lounge Profile & Bank Account", "Lounge Owner", "Bank account updates restricted exclusively to verified Lounge Owners (BR-007).", "Verified Lounge"],
      ["UC-LNG-02", "Manage Lounge Staff Accounts", "Lounge Owner, Manager", "Creates Receptionist and Delivery Personnel accounts under RBAC.", "Verified Lounge"],
      ["UC-LNG-03", "Manage Menus & Price Approvals", "Manager, Owner", "Portion sizes, prep times, ingredients; price changes require Manager approval.", "Authorized role"],
      ["UC-LNG-04", "View Financial & Analytics Reports", "Lounge Owner, Manager", "6 financial figures + best-sellers, peak hours, ratings & cancellations.", "Verified Lounge"]
    ]},
    { name: "9. Feedback & Support Module", img: "assets/diagrams/uc_09_feedback.png", desc: "Completed-order 1â€“5 star lounge reviews, misconduct reports, manager resolution, and Support Admin escalations.", rows: [
      ["UC-FDB-01", "Submit Lounge Review (1â€“5 Stars)", "Student", "Applies to lounge overall (no food-level ratings in V1.0) on completed orders.", "Order completed"],
      ["UC-FDB-02", "Submit Order Complaint / Report", "Student", "Missing/incorrect food or lounge misconduct report (no auto-suspension).", "Order completed"],
      ["UC-FDB-03", "Investigate Lounge Complaints", "Lounge Manager", "First-line investigation and resolution of missing/incorrect food complaints.", "Open complaint"],
      ["UC-FDB-04", "Resolve Escalated Disputes", "Support Administrator", "Handles unresolved order disputes and manual password recovery tickets.", "Escalated ticket"]
    ]},
    { name: "10. Admin Dashboard Module", img: "assets/diagrams/uc_10_admin.png", desc: "Lounge onboarding, campus coordinates, search visibility, student suspension, commission settlement ledger, and audit logs.", rows: [
      ["UC-ADM-01", "Onboard & Verify Lounges", "Super-Admin", "Creates Lounge Owner accounts, verifies lounges, and places map coordinates.", "Super-Admin session"],
      ["UC-ADM-02", "Control Visibility & Suspend Students", "Super-Admin", "Hide lounges from search; apply temporary/permanent student suspensions.", "Super-Admin session"],
      ["UC-ADM-03", "Configure Platform Settings & Stats", "Super-Admin", "Sets device limits, wait-time bounds, and inspects platform transactions.", "Super-Admin session"],
      ["UC-ADM-04", "Monitor Commission Settlement Ledger", "Finance Admin, Super-Admin", "Calculates lounge commissions owed upon completion for periodic offline settlement.", "Admin / Finance session"],
      ["UC-ADM-05", "Maintain Immutable Audit Logs", "System", "Append-only log of user ID, timestamp, IP, and financial/admin details (FR-REP-004).", "Any financial/admin action"]
    ]}
  ],

  srsModules: [
    { id: "MOD-1", title: "Module 1: Student Account & Identity Management", items: [
      ["FR-SAM-001", "Registration collects full name, phone, password, and unique student ID matching ETSXXXX/XX."],
      ["FR-SAM-002", "Phone number modifications require SMS verification of the new mobile number prior to update."],
      ["FR-SAM-003", "Forgotten password recovery in V1.0 processed manually via platform support (SMS reset deferred)."],
      ["FR-SAM-004", "Multi-device student login supported up to a configurable platform maximum device limit."],
      ["FR-SAM-005", "Temporary/permanent account deactivation preserves all historical transaction & financial records permanently."],
      ["FR-SAM-006", "Super-Admins have authority to apply temporary or permanent suspensions to student accounts."]
    ]},
    { id: "MOD-2", title: "Module 2: Discovery, Menu & Cart Management", items: [
      ["FR-DMC-001", "Dual campus lounge discovery via responsive grid view and interactive campus map."],
      ["FR-DMC-002", "Cross-lounge global food search returning item name, unit price, and lounge name with direct navigation."],
      ["FR-DMC-003", "Cart engine enforces single-lounge restriction; completing or clearing active cart required to switch."],
      ["FR-DMC-004", "Students can mark lounges and individual food items as favorites for quick access."],
      ["FR-DMC-005", "Comprehensive order history view and real-time order tracking interface."],
      ["FR-DMC-006", "Blocks order submission to lounges that are closed or temporarily paused."],
      ["FR-DMC-007", "Delivery destination supports manual text input and saved user-named locations."],
      ["FR-DMC-008", "Order scheduling restricted strictly to pickup orders within lounge operating hours (delivery scheduling prohibited)."],
      ["FR-DMC-009", "Displays estimated food preparation times and estimated delivery times prior to checkout."]
    ]},
    { id: "MOD-3", title: "Module 3: Lounge Onboarding, Menu & Staff RBAC", items: [
      ["FR-LMC-001", "Super-Admins manually onboard lounges, create Lounge Owner accounts, and issue temporary credentials."],
      ["FR-LMC-002", "Supports multiple Lounge Owner accounts per lounge and a single Owner managing multiple lounges."],
      ["FR-LMC-003", "Super-Admins verify lounges, toggle active/inactive states, and specify precise campus map coordinates."],
      ["FR-LMC-004", "Super-Admins can hide a lounge from student search results without changing its operational status."],
      ["FR-LMC-005", "Lounge Owners and Managers can create employee accounts (Receptionist, Delivery Personnel) under RBAC."],
      ["FR-LMC-006", "Modifications to lounge bank account details restricted exclusively to verified Lounge Owners."],
      ["FR-LMC-007", "Menu items support name, photo, description, category, ingredients, prep time, availability, and optional portion sizes (add-ons excluded in V1.0)."],
      ["FR-LMC-008", "Receptionists have interface controls to toggle real-time item availability (in-stock / out-of-stock)."],
      ["FR-LMC-009", "Menu price modifications require Lounge Manager approval and preserve historical prices on past orders."]
    ]},
    { id: "MOD-4", title: "Module 4: Order Processing, POS & Kitchen Ticketing Engine", items: [
      ["FR-ORD-001", "Checkout calculates food subtotals and adds configured lounge delivery fee separately for delivery orders."],
      ["FR-ORD-002", "Submitted online orders require explicit Receptionist acceptance before payment proof submission."],
      ["FR-ORD-003", "Real-time alert to student & receptionist if an item becomes unavailable after submission prior to payment verification."],
      ["FR-ORD-004", "Assigns Kitchen Ticket ID (Color Code + 001â€“100) upon acceptance; releases back on cancel/reject; stops allocation if pool exhausted."],
      ["FR-ORD-005", "Receptionist POS interface logs walk-in counter orders (cash/bank, optional customer details)."],
      ["FR-ORD-006", "Database generates permanent, immutable primary key Order ID separate from short kitchen ticket numbers."],
      ["FR-ORD-007", "Database transactional constraints prevent duplicate active ticket color+number combinations in the same lounge."],
      ["FR-ORD-008", "Receptionists control timing of physical ticket paper print handoff to kitchen staff."],
      ["FR-ORD-009", "Receptionists have interface controls to temporarily pause and resume lounge ordering."],
      ["FR-ORD-010", "Active accepted orders remain operational when a lounge reaches its scheduled closing time."]
    ]},
    { id: "MOD-5", title: "Module 5: Payment Processing & Financial Handling", items: [
      ["FR-PAY-001", "Paid directly by student bank transfer to the lounge's bank account (#GEBETA holds zero order funds)."],
      ["FR-PAY-002", "Physical receipts for pickup or uploaded receipt images for delivery as payment proof."],
      ["FR-PAY-003", "Authorized lounge staff manually inspect payment proof and mark verified in the platform."],
      ["FR-PAY-004", "Tracks order fulfillment lifecycle states independently from payment verification states."],
      ["FR-PAY-005", "Post-confirmation refunds/cancellations resolved manually between student & lounge with state changes recorded."],
      ["FR-PAY-006", "Immutable financial audit log records staff user ID, timestamp, and details for every verification, refund, and price change."]
    ]},
    { id: "MOD-6", title: "Module 6: Prepared Food Reassignment & Waste Handling", items: [
      ["FR-PFR-001", "Automated ready-food timer starts as soon as order items are marked 'Ready'."],
      ["FR-PFR-002", "Beyond configured threshold (default 2 hours), Receptionist may cancel original order and initiate food reassignment."],
      ["FR-PFR-003", "Matching engine identifies active candidate orders in the lounge containing identical prepared items."],
      ["FR-PFR-004", "Receptionists manually allocate full or partial quantities across eligible candidate orders."],
      ["FR-PFR-005", "Inventory lifecycle states (Preparing, Ready, Available for Reassignment, Reassigned, Expired/Waste, Handed Over) logged without altering financial audit trails."]
    ]},
    { id: "MOD-7", title: "Module 7: Delivery Operations & Batch Management", items: [
      ["FR-DEL-001", "Lounges manage their own delivery staff (no centralized #GEBETA fleet in V1.0)."],
      ["FR-DEL-002", "Lounge Managers assign delivery personnel to specific orders or delivery batches."],
      ["FR-DEL-003", "Batches group orders chronologically by submission timestamp (target size: 10â€“20 orders)."],
      ["FR-DEL-004", "Batches with <10 orders auto-release for delivery upon reaching maximum batch wait time limit."],
      ["FR-DEL-005", "Lounge Managers can adjust batch wait times within Super-Admin limits."],
      ["FR-DEL-006", "Supports concurrent active delivery batches handled by multiple drivers simultaneously."],
      ["FR-DEL-007", "Driver view restricts student info exclusively to Order Number, Student Phone Number, and Delivery Location."],
      ["FR-DEL-008", "Student tracking view displays assigned delivery person's name and phone number."],
      ["FR-DEL-009", "Delivery fees displayed separately from food subtotals at checkout."],
      ["FR-DEL-010", "Enforces 7-stage delivery lifecycle: Accepted -> Preparing -> Ready -> Driver Assigned -> Payment Status Confirmed -> Out for Delivery -> Delivered."],
      ["FR-DEL-011", "Order completion requires dual confirmation by delivery staff and student."],
      ["FR-DEL-012", "If student is unavailable, driver waits configured duration before returning food for managerial review (no auto-reassignment)."]
    ]},
    { id: "MOD-8", title: "Module 8: Student Subscriptions & Platform Revenue Engine", items: [
      ["FR-SUB-001", "Collects student subscription fees of 30 ETB per Ethiopian calendar month."],
      ["FR-SUB-002", "Paid by bank transfer to #GEBETA's account and manually verified by Super-Admins or Finance Admins."],
      ["FR-SUB-003", "Supports advance subscription payments up to 1 full year (360 ETB for 12 consecutive Ethiopian months)."],
      ["FR-SUB-004", "Subscription ledger calculates validity on Ethiopian calendar month boundaries, including Pagume."],
      ["FR-SUB-005", "Expired subscriptions block new order placement while preserving menu browsing and order history."],
      ["FR-SUB-006", "Rejected subscription payments notify students to re-upload proof or contact support."],
      ["FR-SUB-007", "Automated subscription expiration reminders sent via in-platform notifications and Telegram bot."],
      ["FR-SUB-008", "Calculates future lounge order commissions upon completion and records balances in settlement ledger for offline resolution."]
    ]},
    { id: "MOD-9", title: "Module 9: Feedback, Reviews & Dispute Resolution", items: [
      ["FR-FRD-001", "Order problem reporting enabled exclusively for completed orders."],
      ["FR-FRD-002", "Lounge Managers handle initial investigation and resolution for missing/incorrect food complaints."],
      ["FR-FRD-003", "Unresolved disputes escalate to Support Administrators via Support Dashboard."],
      ["FR-FRD-004", "1â€“5 star rating and written review per completed order applying to the lounge overall (item ratings excluded in V1.0)."],
      ["FR-FRD-005", "Misconduct/poor service reports enter admin review queue without automatic lounge suspensions."]
    ]},
    { id: "MOD-10", title: "Module 10: Notifications & External Channels", items: [
      ["FR-NOT-001", "In-platform notification center delivers real-time status updates for orders, payments, and subscriptions."],
      ["FR-NOT-002", "Optional Telegram bot integration lets students link Telegram for push notifications."],
      ["FR-NOT-003", "Subscription expiration reminders dispatched across both in-platform and Telegram channels."]
    ]},
    { id: "MOD-11", title: "Module 11: Analytics, Reporting & Audit Logging", items: [
      ["FR-REP-001", "Lounge Owner financial dashboard tracks 6 figures: Total Order Value, Confirmed Payments, Completed Revenue, Cancelled Orders Value, Platform Commission Owed, Outstanding Commission Balance."],
      ["FR-REP-002", "Lounge Owners access analytics: best-selling items, peak ordering hours, revenue trends, ratings, cancellations."],
      ["FR-REP-003", "Super-Admins access platform-wide statistics and inspect detailed transactions during investigations."],
      ["FR-REP-004", "Immutable audit logs capture acting user ID, timestamp, IP address, and details for all financial actions."]
    ]}
  ],

  nfrs: [
    ["NFR-PER-001", "Performance", "Initial PWA page load time <= 2.0 seconds over standard 3G mobile networks."],
    ["NFR-PER-002", "Performance", "Real-time ticket transitions and order tracking updates propagate within 1.0 second."],
    ["NFR-PER-003", "Performance", "Supports >= 5,000 active concurrent student sessions and 100 simultaneous lounge order submissions."],
    ["NFR-SEC-001", "Security", "All API routes strictly enforce Role-Based Access Control (RBAC) middleware."],
    ["NFR-SEC-002", "Security", "User passwords salted and hashed with bcrypt or Argon2 prior to storage."],
    ["NFR-SEC-003", "Security", "Financial action audit logs are append-only and immutable."],
    ["NFR-SEC-004", "Security", "HTTPS/TLS 1.3 strictly enforced; HTTP automatically redirected."],
    ["NFR-SEC-005", "Security", "Data privacy masking restricts delivery personnel views to Order #, Phone #, and Delivery Location."],
    ["NFR-USA-001", "Usability", "Receptionist POS counter order entry takes <= 15 seconds for 1â€“3 item walk-ins."],
    ["NFR-USA-002", "Usability", "Mobile PWA touch targets measure at least 48x48 pixels."],
    ["NFR-REL-001", "Reliability", "99.5% operational uptime during designated lounge service hours."],
    ["NFR-REL-002", "Reliability", "PWA handles intermittent mobile network loss gracefully without duplicate order submission."],
    ["NFR-SCA-001", "Scalability", "Modular architecture allows future multi-campus expansion without DB schema refactoring."],
    ["NFR-COM-001", "Compatibility", "Compatible with Chrome, Safari, Firefox, and Edge across iOS and Android."]
  ],

  businessRules: [
    ["BR-001", "Single Student ID Constraint", "Exactly one student account per ETSXXXX/XX university ID; duplicates blocked."],
    ["BR-002", "Single Lounge Cart Limit", "Active cart holds items from only one lounge; switching lounges requires clearing/completing cart."],
    ["BR-003", "Direct Bank Payment", "Order payments transfer directly to receiving lounge's bank account (#GEBETA holds zero escrow)."],
    ["BR-004", "Manual Payment Verification", "Uploaded/physical payment evidence requires explicit staff verification before fulfillment."],
    ["BR-005", "Kitchen Ticket Allocation", "Lounge Color + 001â€“100 unique among active tickets per lounge; halts if pool exhausted."],
    ["BR-006", "Price Change Guard", "Requires Lounge Manager approval; never retroactively alters historical order line prices."],
    ["BR-007", "Bank Account Ownership", "Lounge bank account details modifiable exclusively by verified Lounge Owners."],
    ["BR-008", "Ethiopian Calendar Subscriptions", "30 ETB/month following Ethiopian Calendar including Pagume; up to 360 ETB for 12 consecutive months."],
    ["BR-009", "Subscription Expiry Behavior", "Expired subscriptions block checkout while preserving browsing and order history."],
    ["BR-010", "7-Stage Delivery Flow", "Order Accepted -> Preparing -> Ready -> Driver Assigned -> Payment Status Confirmed -> Out for Delivery -> Delivered."],
    ["BR-011", "Delivery Data Minimization", "Delivery personnel view only Order Number, Student Phone Number, and Delivery Location."],
    ["BR-012", "Chronological Batching", "Batches group orders chronologically by placement timestamp, targeting 10â€“20 orders."],
    ["BR-013", "Batch Timeout Auto-Release", "Batches <10 orders auto-release when configured maximum waiting time expires."],
    ["BR-014", "Prepared Food Reassignment", "Uncollected food past threshold (default 2h) reassigned to matching candidate orders without transferring money records."],
    ["BR-015", "Rating Scope", "1â€“5 star ratings apply exclusively to the lounge overall (no item-level ratings in V1.0)."],
    ["BR-016", "Completed Order Complaints", "Problem reporting and reviews restricted to completed orders."],
    ["BR-017", "Pickup-Only Scheduling", "Order scheduling supported strictly for pickup orders within opening hours."],
    ["BR-018", "Financial Action Logging", "All financial transactions, verification actions, and price modifications must be audit-logged."]
  ],

  useCaseSpecs: [
    { id: "UC-001", title: "Student Places Delivery Order", actors: "Student, Receptionist, System", pre: "Authenticated Student, active subscription, single-lounge cart.", steps: [
      "Student selects delivery checkout and specifies delivery location (typed or saved).",
      "System displays item subtotal, lounge delivery fee, and prep/delivery ETA.",
      "Student submits order -> System creates Order ID, assigns Kitchen Ticket on Receptionist acceptance, and alerts Receptionist.",
      "Student transfers funds directly to lounge bank account and uploads receipt screenshot.",
      "Receptionist verifies receipt -> System updates order to Preparing and notifies Student."
    ], post: "Order accepted, payment verified, kitchen ticket queued." },
    { id: "UC-002", title: "Receptionist Manages Ticket Flow & Counter POS", actors: "Receptionist, System", pre: "Receptionist logged into POS terminal.", steps: [
      "Walk-in customer orders at counter; Receptionist selects items in <= 15s POS interface.",
      "Selects cash/bank payment and optional customer details.",
      "System generates unique Kitchen Ticket (Color + 001â€“100) and prints thermal ticket for kitchen."
    ], post: "Counter order recorded without duplicate active Color+Number conflict." },
    { id: "UC-003", title: "Delivery Batch Assignment & 7-Stage Fulfillment", actors: "Lounge Manager, Delivery Personnel, Student, System", pre: "Multiple delivery orders reach Ready for Delivery.", steps: [
      "System groups 10â€“20 ready orders chronologically (or auto-releases <10 at max wait timeout).",
      "Manager assigns batch to Delivery Personnel -> Driver inspects masked view (Order #, Phone #, Location).",
      "Driver confirms Stage 5 Payment Status Confirmed -> Marks Stage 6 Out for Delivery -> Delivers order.",
      "Delivery Personnel and Student both submit dual confirmation -> Order becomes Delivered."
    ], post: "Orders Delivered and batch completed." },
    { id: "UC-004", title: "Student Subscription Renewal & Verification", actors: "Student, Finance Admin / Super-Admin, System", pre: "Student registered in #GEBETA.", steps: [
      "Student selects renewal (30 ETB/month or up to 360 ETB/year for 12 Ethiopian months).",
      "Transfers payment to #GEBETA bank account and uploads receipt screenshot.",
      "Finance Admin verifies receipt -> System updates Ethiopian calendar ledger (incl. Pagume) and activates ordering."
    ], post: "Subscription extended and ordering permissions restored." },
    { id: "UC-005", title: "Prepared Food Reassignment Workflow", actors: "Receptionist, System", pre: "Prepared food timer exceeds 2-hour threshold without student pickup.", steps: [
      "System flags uncollected food -> Receptionist cancels original order.",
      "Matching engine lists active candidate orders in lounge with identical prepared items.",
      "Receptionist allocates full/partial items to candidate order -> Candidate status updated to Ready."
    ], post: "Food reassigned without altering original financial audit records." }
  ],

  dbTables: [
    ["1. users", "Core Identity", "user_id (PK), full_name, email (UQ), phone_number (UQ), password_hash, telegram_chat_id (UQ), status"],
    ["2. user_roles", "RBAC", "user_role_id (PK), user_id (FK), role_code (8 roles), assigned_by, is_active, UQ(user_id, role_code)"],
    ["3. students", "Student Profile", "student_id (PK), user_id (FK, UQ), university_student_id (UQ: ^ETS\\d{4}/\\d{2}$), department, dormitory_block"],
    ["4. lounges", "Campus Lounges", "lounge_id (PK), owner_user_id (FK), campus_zone, lat/lng, bank_name/number/holder, ticket_color, is_ordering_paused, reassignment_threshold_minutes"],
    ["5. lounge_staff", "Staff Roster", "lounge_staff_id (PK), lounge_id (FK), user_id (FK), staff_role, can_approve_price_change, is_active"],
    ["6. menu_items", "Menu Catalog", "menu_item_id (PK), lounge_id (FK), name, category, price_etb, pending_price_etb, price_change_approved_by, is_available, UQ(menu_item_id, lounge_id)"],
    ["7. carts", "Shopping Cart", "cart_id (PK), student_id (FK, UQ), lounge_id (FK, nullable), UQ(cart_id, lounge_id)"],
    ["8. cart_items", "Single-Lounge Guard", "cart_item_id (PK), cart_id, lounge_id, menu_item_id, quantity > 0; composite FKs enforce single lounge"],
    ["9. orders", "Order Header", "order_id (PK), order_number (UQ), lounge_id, student_id (nullable for POS), order_channel, fulfillment_type, status, payment_status, subtotal/delivery_fee/total, delivery_batch_id, reassigned_from_order_id"],
    ["10. order_lines", "Order Line Items", "order_line_id (PK), order_id (FK), menu_item_id (FK), item_name_snapshot, unit_price_etb, quantity, line_total_etb (generated)"],
    ["11. kitchen_tickets", "Ticket Pool", "kitchen_ticket_id (PK), order_id (FK, UQ), lounge_id (FK), ticket_color, ticket_number (1..100), is_active; PARTIAL UQ WHERE is_active = TRUE"],
    ["12. payment_receipts", "Direct Order Proofs", "payment_receipt_id (PK), order_id (FK), lounge_id (FK), amount_claimed_etb, bank_reference_number, receipt_image_key, verification_status, verified_by_staff_id"],
    ["13. subscriptions", "Ethiopian Calendar", "subscription_id (PK), student_id (FK), ethiopian_year, ethiopian_month (1..13 incl. Pagume), monthly_fee_etb (=30.00), starts_at, ends_at, status"],
    ["14. subscription_payments", "Platform Fees", "subscription_payment_id (PK), subscription_id (FK), amount_etb (=30.00 or multi-month), transaction_reference, receipt_image_key, verified_by_finance_id"],
    ["15. delivery_batches", "Batch Trips", "delivery_batch_id (PK), lounge_id (FK), batch_code (UQ), target_min_orders (10), target_max_orders (20), status, assigned_driver_id"],
    ["16. delivery_assignments", "Dual Confirmation", "delivery_assignment_id (PK), delivery_batch_id (FK), order_id (FK, UQ), delivery_staff_id (FK), payment_status_confirmed_at, delivery_person_confirmed_at, student_confirmed_at, delivered_at"],
    ["17. reviews", "Lounge Ratings", "review_id (PK), order_id (FK, UQ), student_id (FK), lounge_id (FK), rating (CHK 1..5), comment"],
    ["18. complaints", "Order Disputes", "complaint_id (PK), order_id (FK), student_id (FK), lounge_id (FK), category, description, status, reviewed_by_staff_id"],
    ["19. notifications", "Alerts & Telegram", "notification_id (PK), user_id (FK), channel (IN_APP/WEB_PUSH/TELEGRAM), title, body, is_read"],
    ["20. saved_locations", "Campus Locations", "saved_location_id (PK), student_id (FK), label, building_or_block, room_or_landmark, is_default"],
    ["21. student_favorites", "Bookmarks", "favorite_id (PK), student_id (FK), lounge_id (FK) XOR menu_item_id (FK)"],
    ["22. financial_ledger", "Non-Escrow Ledger", "ledger_entry_id (PK), entry_type, lounge_id, order_id, subscription_payment_id, amount_etb, holds_escrow (CHK FALSE)"],
    ["23. audit_logs", "Immutable Audit", "audit_log_id (PK), actor_user_id, actor_role, action, entity_type, entity_id, previous_state (JSONB), new_state (JSONB), ip_address"],
    ["24. support_tickets", "Admin Escalations", "support_ticket_id (PK), created_by_user_id, complaint_id, assigned_admin_id, priority, status, resolution_summary"]
  ],

  acceptanceCriteria: [
    "Pass 100% of defined test cases validating the single-lounge cart restriction.",
    "Zero duplicate active ticket color/number creation during concurrent load testing.",
    "Verification that menu price modifications do not alter existing order historical prices.",
    "Verification that subscription expiration blocks checkout while maintaining browse access.",
    "Strict delivery personnel data masking verified via security access audit (Order #, Phone #, Delivery Location only)."
  ]
};

