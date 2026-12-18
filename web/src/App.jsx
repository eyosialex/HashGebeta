import React, { useEffect, useMemo, useState } from "react";
import { GEBETA_DATA } from "./data";

const DELIVERY_STAGES = [
  {
    stage: 1,
    name: "Order Accepted",
    actor: "Receptionist",
    state: "ORDER_ACCEPTED",
    detail: "Receptionist accepts submitted online order; Kitchen Ticket (Color + 001–100) is immediately assigned and student uploads bank transfer proof.",
    driverView: "Not assigned yet (invisible to Delivery Personnel).",
    studentView: "Order Accepted! Ticket BLUE-014 assigned. Transfer directly to Lounge bank account and upload receipt."
  },
  {
    stage: 2,
    name: "Preparing",
    actor: "Receptionist / Kitchen",
    state: "PREPARING",
    detail: "Receptionist manually verifies uploaded bank receipt (non-escrow), writes immutable audit log, and queues ticket in Lounge Kitchen.",
    driverView: "Not assigned yet.",
    studentView: "Payment Verified! Lounge Kitchen is preparing your food."
  },
  {
    stage: 3,
    name: "Ready for Delivery",
    actor: "Lounge Kitchen",
    state: "READY_FOR_DELIVERY",
    detail: "Food preparation complete. Order enters chronological batching queue (target 10–20 orders; <10 auto-releases at max batch wait time).",
    driverView: "Waiting for Lounge Manager batch assignment.",
    studentView: "Food is Ready! Waiting to be grouped into a campus delivery batch."
  },
  {
    stage: 4,
    name: "Delivery Person Assigned",
    actor: "Lounge Manager",
    state: "DELIVERY_PERSON_ASSIGNED",
    detail: "Lounge Manager assigns chronological batch to a lounge-managed Delivery Person.",
    driverView: "MASKED PRIVACY VIEW (BR-011): Order #ORD-2026-014 | Phone: +251-911-000-111 | Location: Block 42, Dorm 204. (Academic ID, email & cart history hidden.)",
    studentView: "Assigned Driver: Abebe Kebede (+251-912-345-678)."
  },
  {
    stage: 5,
    name: "Payment Status Confirmed",
    actor: "Delivery Personnel",
    state: "PAYMENT_STATUS_CONFIRMED",
    detail: "Driver confirms that Receptionist payment verification is VERIFIED before collecting food (driver never performs receipt verification).",
    driverView: "Payment Status: VERIFIED by Receptionist -> Confirmed for pickup.",
    studentView: "Driver confirmed payment status at lounge counter."
  },
  {
    stage: 6,
    name: "Picked Up / Out for Delivery",
    actor: "Delivery Personnel",
    state: "PICKED_UP_OUT_FOR_DELIVERY",
    detail: "Driver collects the batch and departs toward AASTU student dormitories/blocks.",
    driverView: "In transit to Block 42, Dorm 204 (waits configured duration if student unavailable).",
    studentView: "Out for Delivery! Your food is on the way."
  },
  {
    stage: 7,
    name: "Delivered (Dual Confirmed)",
    actor: "Driver + Student",
    state: "DELIVERED",
    detail: "Requires BOTH Delivery Personnel completion update AND Student receipt confirmation (FR-DEL-011). Active Kitchen Ticket returns to available pool.",
    driverView: "Driver confirmed at 12:34. Dual confirmation complete!",
    studentView: "Student confirmed receipt! Order Delivered. Review & Complaint unlocked."
  }
];

const CONSISTENCY_CHECKS = [
  ["1", "Identical 8 actor names across all diagrams", "Verified", "Student, Lounge Owner, Lounge Manager, Receptionist, Delivery Personnel, Super-Admin, Finance Administrator, Support Administrator."],
  ["2", "Strict separation of payment duties", "Verified", "Receptionists verify order receipts manually; Delivery Personnel only confirm verified status at Stage 5."],
  ["3", "7-stage delivery lifecycle alignment", "Verified", "Activity, Sequence, Class, ERD, and SRS all enforce the exact 7 delivery stages."],
  ["4", "Non-escrow direct-to-lounge model", "Verified", "financial_ledger enforces CHECK (holds_escrow = FALSE), separated from payment_receipts."],
  ["5", "Single-lounge cart enforcement", "Verified", "Enforced in Use Case <<include>>, Activity gate, Sequence check, and composite DB FK."],
  ["6", "Kitchen ticket uniqueness (001–100 + Color)", "Verified", "Partial unique PostgreSQL index WHERE is_active = TRUE prevents concurrent duplicates."]
];

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [activeTab, setActiveTab] = useState("overview");
  const [globalQuery, setGlobalQuery] = useState("");
  const [diagramCat, setDiagramCat] = useState("All");
  const [selectedActorIdx, setSelectedActorIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [driverConfirmed, setDriverConfirmed] = useState(false);
  const [studentConfirmed, setStudentConfirmed] = useState(false);

  // Cart & Kitchen Ticket simulator state
  const [selectedLounge, setSelectedLounge] = useState("KK|BLUE");
  const [cartLounge, setCartLounge] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [cartMsg, setCartMsg] = useState("Cart is empty. Select a lounge and add an item.");
  const [cartTone, setCartTone] = useState("");
  const [activeTickets, setActiveTickets] = useState(["BLUE-001", "BLUE-002"]);

  // Ethiopian subscription simulator state
  const [subMonths, setSubMonths] = useState(1);
  const [includePagume, setIncludePagume] = useState(true);

  // SRS & DB filters
  const [srsModuleFilter, setSrsModuleFilter] = useState("ALL");
  const [srsQuery, setSrsQuery] = useState("");
  const [ucModIdx, setUcModIdx] = useState(0);
  const [dbQuery, setDbQuery] = useState("");
  const [checkedCriteria, setCheckedCriteria] = useState({});

  // Lightbox Zoom Modal state
  const [zoomState, setZoomState] = useState({ open: false, src: "", title: "", scale: 1 });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const openZoom = (src, title) => setZoomState({ open: true, src, title, scale: 1 });
  const closeZoom = () => setZoomState((z) => ({ ...z, open: false }));

  const filteredDiagrams = useMemo(() => {
    if (diagramCat === "All") return GEBETA_DATA.diagrams;
    return GEBETA_DATA.diagrams.filter((d) => d.category === diagramCat);
  }, [diagramCat]);

  const filteredSrsModules = useMemo(() => {
    const q = srsQuery.trim().toLowerCase();
    return GEBETA_DATA.srsModules
      .filter((m) => srsModuleFilter === "ALL" || m.id === srsModuleFilter)
      .map((m) => ({
        ...m,
        items: m.items.filter(([id, text]) => !q || id.toLowerCase().includes(q) || text.toLowerCase().includes(q))
      }))
      .filter((m) => m.items.length > 0);
  }, [srsModuleFilter, srsQuery]);

  const filteredNfrs = useMemo(() => {
    const q = srsQuery.trim().toLowerCase();
    return GEBETA_DATA.nfrs.filter(
      ([id, cat, text]) => !q || id.toLowerCase().includes(q) || cat.toLowerCase().includes(q) || text.toLowerCase().includes(q)
    );
  }, [srsQuery]);

  const filteredDbTables = useMemo(() => {
    const q = dbQuery.trim().toLowerCase();
    return GEBETA_DATA.dbTables.filter(
      ([name, grp, cols]) => !q || name.toLowerCase().includes(q) || grp.toLowerCase().includes(q) || cols.toLowerCase().includes(q)
    );
  }, [dbQuery]);

  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    const hits = [];
    GEBETA_DATA.srsModules.forEach((m) =>
      m.items.forEach(([id, txt]) => {
        if (id.toLowerCase().includes(q) || txt.toLowerCase().includes(q)) {
          hits.push({ kind: "FR", title: id, detail: txt, tab: "requirements" });
        }
      })
    );
    GEBETA_DATA.businessRules.forEach(([id, name, txt]) => {
      if (id.toLowerCase().includes(q) || name.toLowerCase().includes(q) || txt.toLowerCase().includes(q)) {
        hits.push({ kind: "BR", title: `${id}: ${name}`, detail: txt, tab: "usecases" });
      }
    });
    GEBETA_DATA.dbTables.forEach(([name, grp, cols]) => {
      if (name.toLowerCase().includes(q) || cols.toLowerCase().includes(q)) {
        hits.push({ kind: "DB", title: `${name} (${grp})`, detail: cols, tab: "database" });
      }
    });
    GEBETA_DATA.diagrams.forEach((d) => {
      if (d.title.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q)) {
        hits.push({ kind: "UML", title: `${d.figure}: ${d.title}`, detail: d.summary, tab: "diagrams" });
      }
    });
    return hits.slice(0, 18);
  }, [globalQuery]);

  const handleAddCart = () => {
    const [code] = selectedLounge.split("|");
    if (cartLounge && cartLounge !== code) {
      setCartMsg(`Blocked by BR-002! Cart already has ${cartCount} item(s) from ${cartLounge}. Complete or clear your cart before adding from ${code}.`);
      setCartTone("warn");
      return;
    }
    setCartLounge(code);
    setCartCount((c) => c + 1);
    setCartMsg(`Added item to ${code} cart (${cartCount + 1} total). Single-lounge check passed.`);
    setCartTone("ok");
  };

  const handleClearCart = () => {
    setCartLounge(null);
    setCartCount(0);
    setCartMsg("Cart cleared. You can now order from any campus lounge.");
    setCartTone("");
  };

  const handleIssueTicket = () => {
    const [, color] = selectedLounge.split("|");
    for (let n = 1; n <= 100; n++) {
      const candidate = `${color}-${String(n).padStart(3, "0")}`;
      if (!activeTickets.includes(candidate)) {
        setActiveTickets((prev) => [...prev, candidate]);
        return;
      }
    }
  };

  const handleReleaseTicket = () => {
    setActiveTickets((prev) => prev.slice(1));
  };

  const currentActor = GEBETA_DATA.actors[selectedActorIdx];
  const currentStage = DELIVERY_STAGES[stageIdx];
  const currentUcMod = GEBETA_DATA.useCaseModules[ucModIdx];
  const subCost = Math.min(subMonths, 12) * 30;
  const subLabel =
    subMonths === 12
      ? `Full Year Advance Plan: 360 ETB (12 Ethiopian months${includePagume ? " + Pagume grace boundary" : ""})`
      : subMonths === 13
      ? `12 Months + Pagume (Month 13): ${includePagume ? "360 ETB (bundled Pagume) or 390 ETB (pending stakeholder decision)" : "360 ETB"}`
      : `${subMonths} Ethiopian Month(s): ${subMonths * 30} ETB`;

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">#G</div>
          <div>
            <div className="brand-title">#GEBETA React Architecture &amp; SRS Explorer</div>
            <div className="brand-sub">AASTU Campus Lounge Management &amp; Food Ordering System (V1.0 PWA)</div>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="search-wrap">
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search FRs, BRs, tables, diagrams, roles..."
              aria-label="Global search"
            />
          </div>
          <button className="btn-ghost" onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}>
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </header>

      <nav className="tabbar" role="tablist">
        {[
          ["overview", "Overview & Architecture"],
          ["diagrams", "UML Diagrams (9)"],
          ["simulators", "Roles & Interactive Simulators"],
          ["requirements", "SRS Requirements (FR / NFR)"],
          ["usecases", "10 Use Case Modules & Rules"],
          ["database", "Database & ERD (24 Tables)"],
          ["acceptance", "Acceptance & Consistency"]
        ].map(([key, label]) => (
          <button
            key={key}
            className={`tab-btn ${activeTab === key ? "active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="container">
        {globalResults && (
          <section className="card">
            <div className="card-head">
              <h2>Global Search Results ({globalResults.length})</h2>
              <button className="btn-ghost" onClick={() => setGlobalQuery("")}>Clear Search</button>
            </div>
            {globalResults.length === 0 ? (
              <p>No matches found for &ldquo;{globalQuery}&rdquo;.</p>
            ) : (
              <div className="grid-2">
                {globalResults.map((hit, i) => (
                  <div
                    key={i}
                    className="mini-box"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setActiveTab(hit.tab);
                      setGlobalQuery("");
                    }}
                  >
                    <span className="pill pill-accent">{hit.kind}</span>
                    <h4 style={{ marginTop: 6 }}>{hit.title}</h4>
                    <p>{hit.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <section className="tab-panel active">
            <div className="hero">
              <div>
                <span className="pill pill-accent">IEEE SRS V1.0 + UML 2.5 ARCHITECTURE</span>
                <h1>#GEBETA Campus Lounge Management &amp; Food Ordering System</h1>
                <p>
                  Mobile-first Progressive Web Application (PWA) built for <strong>Addis Ababa Science and Technology University (AASTU)</strong>,
                  connecting students with campus food lounges through direct-to-lounge bank transfers (zero escrow), manual receptionist
                  receipt verification, color-coded kitchen tickets (<code>001–100</code>), chronological delivery batching (<code>10–20</code> orders),
                  and Ethiopian-calendar monthly subscriptions (<code>30 ETB/month</code> including Pagume).
                </p>
                <div className="hero-cta">
                  <button className="btn-primary" onClick={() => setActiveTab("diagrams")}>Explore All UML Diagrams</button>
                  <button className="btn-secondary" onClick={() => setActiveTab("simulators")}>Launch Workflow Simulators</button>
                </div>
              </div>
              <div className="hero-metrics">
                <div className="metric-card"><div className="metric-val">8</div><div className="metric-lbl">RBAC User Roles</div></div>
                <div className="metric-card"><div className="metric-val">11</div><div className="metric-lbl">SRS Modules (76 FRs)</div></div>
                <div className="metric-card"><div className="metric-val">18</div><div className="metric-lbl">Business Rules</div></div>
                <div className="metric-card"><div className="metric-val">24</div><div className="metric-lbl">PostgreSQL Tables</div></div>
                <div className="metric-card"><div className="metric-val">7</div><div className="metric-lbl">Delivery Stages</div></div>
                <div className="metric-card"><div className="metric-val">19</div><div className="metric-lbl">Rendered Diagrams</div></div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <h2>1.1 Purpose &amp; 1.2 Scope</h2>
                <p>Defines functional, non-functional, business, interface, and data specifications for <strong>#GEBETA V1.0 PWA</strong>:</p>
                <ul className="clean-list">
                  <li><strong>Student Ordering &amp; Discovery:</strong> Grid &amp; interactive AASTU campus map, cross-lounge food search, single-lounge cart.</li>
                  <li><strong>Lounge Operations &amp; POS:</strong> Counter walk-in POS (&le;15s entry), menu/portion management, pause/resume ordering.</li>
                  <li><strong>Kitchen Ticketing &amp; Reassignment:</strong> Color + <code>001–100</code> active tickets and 2-hour uncollected food matching engine.</li>
                  <li><strong>Delivery Batching:</strong> Chronological <code>10–20</code> batches, masked driver view, and 7-stage dual-confirmed delivery.</li>
                  <li><strong>Student Subscriptions:</strong> <code>30 ETB/month</code> (up to <code>360 ETB/year</code>) aligned with Ethiopian calendar + Pagume.</li>
                  <li><strong>Super-Admin &amp; Finance Governance:</strong> Lounge onboarding, map coordinates, settlement ledger, immutable audit logs.</li>
                </ul>
              </div>
              <div className="card">
                <h2>2.4–2.6 Operating Environment, Constraints &amp; Assumptions</h2>
                <ul className="clean-list">
                  <li><strong>Operating Environment:</strong> Mobile-first responsive PWA (Chrome, Safari, Firefox, Edge), HTTPS/TLS 1.3 API, WebSockets/SSE, PostgreSQL.</li>
                  <li><strong>Campus Scope (V1.0):</strong> Strictly AASTU; native mobile apps excluded; modular schema ready for multi-campus scale.</li>
                  <li><strong>Direct Payment Model:</strong> Direct bank transfer to lounge account (#GEBETA holds zero escrow); manual staff receipt verification.</li>
                  <li><strong>Single Account Mandate:</strong> Unique student account per <code>ETSXXXX/XX</code> ID; support-assisted password recovery in V1.0.</li>
                  <li><strong>Fleet &amp; Notifications:</strong> Lounges manage their own delivery personnel; Telegram Bot API provides optional secondary alerts.</li>
                </ul>
              </div>
            </div>

            <div className="card">
              <div className="card-head">
                <h2>4. External Interfaces &amp; 4-Layer Component Architecture</h2>
                <button
                  className="btn-ghost"
                  onClick={() => openZoom("assets/diagrams/06_component_diagram.svg", "Figure 6: UML Component Diagram — 4-Layer Architecture")}
                >
                  Zoom Component Diagram
                </button>
              </div>
              <div className="grid-4">
                <div className="mini-box"><h4>4.1 User Interfaces</h4><p>320px–desktop responsive PWA (&ge;48x48px touch targets) + 7 role dashboards including &le;15s POS.</p></div>
                <div className="mini-box"><h4>4.2 Hardware Interfaces</h4><p>POS thermal/office ticket printers and mobile device camera capture for receipt images.</p></div>
                <div className="mini-box"><h4>4.3 Software Interfaces</h4><p>Telegram Bot API, Service Workers, Web Push API (VAPID), IndexedDB/LocalStorage.</p></div>
                <div className="mini-box"><h4>4.4 Communication</h4><p>HTTPS/TLS 1.3 + WebSockets/SSE with HTTP long-polling fallback (&le;1.0s ticket updates).</p></div>
              </div>
              <div
                className="diagram-preview-frame"
                onClick={() => openZoom("assets/diagrams/06_component_diagram.svg", "Figure 6: UML Component Diagram — 4-Layer Architecture")}
              >
                <img src="assets/diagrams/06_component_diagram.svg" alt="Component Diagram" />
                <div className="zoom-hint">Click diagram to open interactive pan &amp; zoom viewer</div>
              </div>
            </div>

            <div className="card">
              <h2>1.3 Definitions, Acronyms &amp; Abbreviations</h2>
              <div className="grid-4">
                {GEBETA_DATA.meta.definitions.map((d) => (
                  <div key={d.term} className="mini-box">
                    <h4>{d.term}</h4>
                    <p>{d.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: UML DIAGRAMS */}
        {activeTab === "diagrams" && (
          <section className="tab-panel active">
            <div className="section-header">
              <div>
                <h1>System Architecture &amp; UML Diagrams</h1>
                <p>Click any diagram to launch the full-screen zoom viewer.</p>
              </div>
              <div className="filter-pills">
                {["All", "Use Case", "Behavioral", "Structural", "Database", "Architecture"].map((cat) => (
                  <button
                    key={cat}
                    className={`pill-btn ${diagramCat === cat ? "active" : ""}`}
                    onClick={() => setDiagramCat(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="diagram-grid">
              {filteredDiagrams.map((d) => (
                <div key={d.id} className="diagram-card">
                  <div className="diagram-thumb" onClick={() => openZoom(d.image, `${d.figure}: ${d.title}`)}>
                    <img src={d.image} alt={d.title} loading="lazy" />
                  </div>
                  <div className="diagram-body">
                    <div><span className="pill pill-accent">{d.figure} &middot; {d.category}</span></div>
                    <h3>{d.title}</h3>
                    <p>{d.summary}</p>
                    <ul>
                      {d.highlights.map((h, i) => <li key={i}>{h}</li>)}
                    </ul>
                    <div style={{ marginTop: "auto" }}>
                      <button className="btn-primary" onClick={() => openZoom(d.image, `${d.figure}: ${d.title}`)}>
                        Zoom Diagram
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: ROLES & SIMULATORS */}
        {activeTab === "simulators" && (
          <section className="tab-panel active">
            <h1>User Roles &amp; Interactive System Simulators</h1>
            <div className="card">
              <h2>2.3 Eight RBAC User Classes</h2>
              <div className="actor-tabs">
                {GEBETA_DATA.actors.map((a, idx) => (
                  <button
                    key={a.name}
                    className={`actor-tab ${selectedActorIdx === idx ? "active" : ""}`}
                    onClick={() => setSelectedActorIdx(idx)}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
              <div className="actor-detail-box">
                <span className="pill pill-accent">{currentActor.badge}</span>
                <h3 style={{ margin: "8px 0 4px" }}>{currentActor.name}</h3>
                <p style={{ margin: "0 0 10px", color: "var(--muted)" }}>{currentActor.summary}</p>
                <ul className="clean-list">
                  {currentActor.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
                <p style={{ marginTop: 10, fontSize: 13 }}><strong>Constraints:</strong> {currentActor.constraints}</p>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <h2>Interactive 7-Stage Delivery &amp; Privacy Simulator</h2>
                <p>Simulates <code>FR-DEL-010</code>, masked driver privacy (<code>BR-011</code>), and dual confirmation (<code>FR-DEL-011</code>).</p>
                <div className="stepper">
                  {DELIVERY_STAGES.map((st, idx) => (
                    <button
                      key={st.stage}
                      className={`step-item ${idx < stageIdx ? "done" : ""} ${idx === stageIdx ? "active" : ""}`}
                      onClick={() => setStageIdx(idx)}
                    >
                      {st.stage}. {st.name}
                    </button>
                  ))}
                </div>
                <div className="sim-box">
                  <div><strong>Stage {currentStage.stage}: {currentStage.name}</strong> (<code>{currentStage.state}</code>)</div>
                  <div style={{ marginTop: 6 }}>{currentStage.detail}</div>
                  <div style={{ marginTop: 10 }}><strong>Delivery Personnel View:</strong> <span>{currentStage.driverView}</span></div>
                  <div style={{ marginTop: 6 }}><strong>Student Tracker View:</strong> <span>{currentStage.studentView}</span></div>
                  {stageIdx === 6 && (
                    <div className="sim-row" style={{ marginTop: 10 }}>
                      <label className="chk-inline">
                        <input type="checkbox" checked={driverConfirmed} onChange={(e) => setDriverConfirmed(e.target.checked)} />
                        Driver Confirmed
                      </label>
                      <label className="chk-inline">
                        <input type="checkbox" checked={studentConfirmed} onChange={(e) => setStudentConfirmed(e.target.checked)} />
                        Student Confirmed
                      </label>
                      <span className="pill pill-accent">
                        {driverConfirmed && studentConfirmed ? "DELIVERED (Ticket Released)" : "Awaiting Dual Confirmation"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="sim-controls">
                  <button className="btn-ghost" disabled={stageIdx === 0} onClick={() => setStageIdx((s) => Math.max(0, s - 1))}>
                    Previous Stage
                  </button>
                  <button className="btn-primary" disabled={stageIdx === 6} onClick={() => setStageIdx((s) => Math.min(6, s + 1))}>
                    Advance Stage
                  </button>
                </div>
              </div>

              <div className="card">
                <h2>Cart, Kitchen Ticket &amp; Ethiopian Subscription Simulators</h2>
                <div>
                  <h4>1. Single-Lounge Cart &amp; Ticket Pool (<code>BR-002</code>, <code>BR-005</code>)</h4>
                  <div className="sim-row">
                    <select value={selectedLounge} onChange={(e) => setSelectedLounge(e.target.value)}>
                      <option value="KK|BLUE">KK Lounge (Color: BLUE)</option>
                      <option value="CH|GREEN">Chefe Lounge (Color: GREEN)</option>
                      <option value="ST|AMBER">Student Center Cafe (Color: AMBER)</option>
                    </select>
                    <button className="btn-primary" onClick={handleAddCart}>Add Item</button>
                    <button className="btn-ghost" onClick={handleClearCart}>Clear Cart</button>
                  </div>
                  <div className={`sim-output ${cartTone}`}>{cartMsg}</div>
                  <div className="sim-row">
                    <button className="btn-secondary" onClick={handleIssueTicket}>Accept Order &rarr; Issue Ticket</button>
                    <button className="btn-ghost" onClick={handleReleaseTicket} disabled={activeTickets.length === 0}>
                      Close Oldest Ticket
                    </button>
                  </div>
                  <div className="sim-output">
                    <strong>Active Kitchen Tickets ({activeTickets.length}/100):</strong>{" "}
                    {activeTickets.length ? activeTickets.join(", ") : "Pool empty (all released)"}
                  </div>
                </div>

                <div style={{ marginTop: 16 }}>
                  <h4>2. Ethiopian Calendar Subscription (<code>BR-008</code>)</h4>
                  <div className="sim-row">
                    <label>Months: <strong>{subMonths}</strong></label>
                    <input
                      type="range"
                      min="1"
                      max="13"
                      value={subMonths}
                      onChange={(e) => setSubMonths(Number(e.target.value))}
                    />
                    <label className="chk-inline">
                      <input type="checkbox" checked={includePagume} onChange={(e) => setIncludePagume(e.target.checked)} />
                      Pagume (Month 13)
                    </label>
                  </div>
                  <div className="sim-output ok">
                    <strong>{subLabel}</strong> &mdash; Standard rate: 30 ETB/Ethiopian month (max 12-month advance = 360 ETB, manual verification by Finance Admin).
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: SRS REQUIREMENTS */}
        {activeTab === "requirements" && (
          <section className="tab-panel active">
            <div className="section-header">
              <div>
                <h1>Functional &amp; Non-Functional Requirements</h1>
                <p>Explore all 11 SRS Modules and 14 Non-Functional Requirements.</p>
              </div>
              <div className="filter-bar">
                <select value={srsModuleFilter} onChange={(e) => setSrsModuleFilter(e.target.value)}>
                  <option value="ALL">All 11 Modules</option>
                  {GEBETA_DATA.srsModules.map((m) => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
                <input
                  type="search"
                  value={srsQuery}
                  onChange={(e) => setSrsQuery(e.target.value)}
                  placeholder="Filter FR / NFR text..."
                />
              </div>
            </div>
            {filteredSrsModules.map((m) => (
              <div key={m.id} className="card">
                <h2>{m.title} ({m.items.length})</h2>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th style={{ width: 130 }}>ID</th><th>Specification</th></tr></thead>
                    <tbody>
                      {m.items.map(([id, text]) => (
                        <tr key={id}><td><code>{id}</code></td><td>{text}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
            <div className="card">
              <h2>5. Non-Functional Requirements ({filteredNfrs.length})</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th style={{ width: 130 }}>ID</th><th style={{ width: 140 }}>Category</th><th>Specification</th></tr></thead>
                  <tbody>
                    {filteredNfrs.map(([id, cat, text]) => (
                      <tr key={id}><td><code>{id}</code></td><td><strong>{cat}</strong></td><td>{text}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 5: USE CASES & BUSINESS RULES */}
        {activeTab === "usecases" && (
          <section className="tab-panel active">
            <h1>10 Modular Use Case Diagrams, Specifications &amp; 18 Business Rules</h1>
            <div className="card">
              <h2>10 Functional Use Case Modules (Zero-Overlap Diagrams + Tables)</h2>
              <div className="filter-pills" style={{ marginBottom: 14 }}>
                {GEBETA_DATA.useCaseModules.map((m, idx) => (
                  <button
                    key={m.name}
                    className={`pill-btn ${ucModIdx === idx ? "active" : ""}`}
                    onClick={() => setUcModIdx(idx)}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
              <div className="grid-2" style={{ alignItems: "start" }}>
                <div
                  className="diagram-preview-frame"
                  style={{ marginTop: 0 }}
                  onClick={() => openZoom(currentUcMod.img, currentUcMod.name)}
                >
                  <img src={currentUcMod.img} alt={currentUcMod.name} />
                  <div className="zoom-hint">Click module diagram to zoom</div>
                </div>
                <div>
                  <h3>{currentUcMod.name}</h3>
                  <p style={{ color: "var(--muted)", marginTop: 0 }}>{currentUcMod.desc}</p>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead><tr><th>UC ID</th><th>Use Case</th><th>Actors</th><th>Details &amp; Rules</th><th>Precondition</th></tr></thead>
                      <tbody>
                        {currentUcMod.rows.map((r) => (
                          <tr key={r[0]}>
                            <td><code>{r[0]}</code></td>
                            <td><strong>{r[1]}</strong></td>
                            <td>{r[2]}</td>
                            <td>{r[3]}</td>
                            <td>{r[4]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <h2>Section 7: SRS Core Use Cases (UC-001 to UC-005)</h2>
              <div className="grid-2">
                {GEBETA_DATA.useCaseSpecs.map((uc) => (
                  <div key={uc.id} className="mini-box">
                    <span className="pill pill-accent">{uc.id}</span>
                    <h4 style={{ marginTop: 6 }}>{uc.title}</h4>
                    <p><strong>Actors:</strong> {uc.actors}</p>
                    <p><strong>Precondition:</strong> {uc.pre}</p>
                    <ol className="clean-list">
                      {uc.steps.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                    <p style={{ marginTop: 6 }}><strong>Postcondition:</strong> {uc.post}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h2>Section 6: Strict Business Rules (BR-001 to BR-018)</h2>
              <div className="grid-3">
                {GEBETA_DATA.businessRules.map(([id, name, desc]) => (
                  <div key={id} className="mini-box">
                    <span className="pill pill-accent">{id}</span>
                    <h4 style={{ marginTop: 6 }}>{name}</h4>
                    <p>{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 6: DATABASE & ERD */}
        {activeTab === "database" && (
          <section className="tab-panel active">
            <div className="section-header">
              <div>
                <h1>PostgreSQL Data Model &amp; ERD (24 Tables)</h1>
                <p>Section 8 Data Requirements, validation constraints, retention policy, and full relational catalog.</p>
              </div>
              <button
                className="btn-primary"
                onClick={() => openZoom("assets/diagrams/05_erd_diagram.svg", "Figure 5: PostgreSQL Entity Relationship Diagram (24 Tables)")}
              >
                Open Full ERD Viewer
              </button>
            </div>
            <div className="card">
              <div
                className="diagram-preview-frame"
                onClick={() => openZoom("assets/diagrams/05_erd_diagram.svg", "Figure 5: PostgreSQL Entity Relationship Diagram (24 Tables)")}
              >
                <img src="assets/diagrams/05_erd_diagram.svg" alt="ERD" />
                <div className="zoom-hint">Click ERD diagram to zoom and inspect all 24 tables &amp; relationships</div>
              </div>
            </div>
            <div className="grid-3" style={{ marginBottom: 16 }}>
              <div className="mini-box card"><h4>Student ID Validation</h4><p>Regex <code>^ETS\d&#123;4&#125;/\d&#123;2&#125;$</code> enforced with 1 account per ID.</p></div>
              <div className="mini-box card"><h4>Ticket &amp; Rating Ranges</h4><p>Tickets <code>001–100</code> unique active per color/lounge. Ratings integer <code>1–5</code>.</p></div>
              <div className="mini-box card"><h4>Non-Escrow &amp; Retention</h4><p><code>holds_escrow = FALSE</code>; audit &amp; financial logs retained indefinitely.</p></div>
            </div>
            <div className="card">
              <div className="card-head">
                <h2>24 Normalized PostgreSQL Tables ({filteredDbTables.length})</h2>
                <input
                  type="search"
                  value={dbQuery}
                  onChange={(e) => setDbQuery(e.target.value)}
                  placeholder="Search tables or columns..."
                />
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Table</th><th>Domain Group</th><th>Key Columns &amp; Constraints</th></tr></thead>
                  <tbody>
                    {filteredDbTables.map(([name, grp, cols]) => (
                      <tr key={name}><td><strong>{name}</strong></td><td>{grp}</td><td><code>{cols}</code></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 7: ACCEPTANCE & CONSISTENCY */}
        {activeTab === "acceptance" && (
          <section className="tab-panel active">
            <h1>Acceptance Criteria, Consistency Verification &amp; Open Issues</h1>
            <div className="grid-2">
              <div className="card">
                <h2>Section 10: SRS Acceptance Criteria</h2>
                {GEBETA_DATA.acceptanceCriteria.map((ac, i) => (
                  <label key={i} className="checklist-item">
                    <input
                      type="checkbox"
                      checked={!!checkedCriteria[i]}
                      onChange={(e) => setCheckedCriteria((prev) => ({ ...prev, [i]: e.target.checked }))}
                    />
                    <span><strong>AC-{i + 1}:</strong> {ac}</span>
                  </label>
                ))}
              </div>
              <div className="card">
                <h2>Section 11: Open Issues &amp; Stakeholder Decisions</h2>
                <ul className="clean-list">
                  <li><strong>Pagume Billing:</strong> Confirm whether Pagume (5–6 days) is bundled or billed separately at 30 ETB.</li>
                  <li><strong>Invalid Payment Timeout:</strong> Define max retry attempts &amp; grace period before auto-cancellation.</li>
                  <li><strong>Commission &amp; Delivery Fee Policy:</strong> Confirm flat vs. zone-based delivery fees and lounge commission rate.</li>
                  <li><strong>Food Reassignment Pricing:</strong> Clarify whether reassigned food (after 2h threshold) charges full or discounted price.</li>
                  <li><strong>Minimum Batch Timeout:</strong> Confirm exact max wait bounds before batches &lt;10 auto-release.</li>
                  <li><strong>Driver Phone Masking:</strong> Confirm whether direct student phone or masked proxy phone is displayed in V1.0.</li>
                </ul>
              </div>
            </div>
            <div className="card">
              <h2>Cross-Diagram Consistency Verification</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>#</th><th>Verification Check</th><th>Status</th><th>Evidence</th></tr></thead>
                  <tbody>
                    {CONSISTENCY_CHECKS.map(([num, chk, st, ev]) => (
                      <tr key={num}><td>{num}</td><td><strong>{chk}</strong></td><td><span className="pill pill-accent">{st}</span></td><td>{ev}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      {zoomState.open && (
        <div className="modal" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) closeZoom(); }}>
          <div className="modal-toolbar">
            <div className="modal-title">{zoomState.title}</div>
            <div className="modal-controls">
              <button className="btn-ghost" onClick={() => setZoomState((z) => ({ ...z, scale: Math.max(0.4, +(z.scale - 0.25).toFixed(2)) }))}>-</button>
              <span>{Math.round(zoomState.scale * 100)}%</span>
              <button className="btn-ghost" onClick={() => setZoomState((z) => ({ ...z, scale: Math.min(3.5, +(z.scale + 0.25).toFixed(2)) }))}>+</button>
              <button className="btn-ghost" onClick={() => setZoomState((z) => ({ ...z, scale: 1 }))}>Reset</button>
              <button className="btn-primary" onClick={closeZoom}>Close</button>
            </div>
          </div>
          <div className="modal-viewport">
            <img
              src={zoomState.src}
              alt={zoomState.title}
              style={{ transform: `scale(${zoomState.scale})` }}
            />
          </div>
        </div>
      )}
    </>
  );
}
