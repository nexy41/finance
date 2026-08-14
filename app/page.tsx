"use client";

import { useMemo, useState, type ReactNode } from "react";

type ClaimStatus = "Pending review" | "Approved" | "Needs information";
type Claim = { id: string; merchant: string; date: string; amount: number; category: string; status: ClaimStatus; submittedBy: string; note?: string };

const initialClaims: Claim[] = [
  { id: "CLM-2408", merchant: "Grab Malaysia", date: "14 Aug 2026", amount: 42.5, category: "Transport", status: "Pending review", submittedBy: "Aina Rahman" },
  { id: "CLM-2407", merchant: "The Coffee Bean", date: "13 Aug 2026", amount: 18.9, category: "Client meeting", status: "Needs information", submittedBy: "You", note: "Please add the client name." },
  { id: "CLM-2406", merchant: "Google Workspace", date: "12 Aug 2026", amount: 79, category: "Software", status: "Approved", submittedBy: "Aina Rahman" },
  { id: "CLM-2405", merchant: "Printcious", date: "10 Aug 2026", amount: 126, category: "Marketing", status: "Approved", submittedBy: "You" },
];
const money = new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR" });

/* ---------------------------------------------------------------- icons */

const paths: Record<string, ReactNode> = {
  claims: <><path d="M12 3.2 21 8l-9 4.8L3 8l9-4.8Z" /><path d="M3 13.2 12 18l9-4.8" /></>,
  review: <><path d="M9 4.5H7.4A2.4 2.4 0 0 0 5 6.9v12.2a2.4 2.4 0 0 0 2.4 2.4h9.2a2.4 2.4 0 0 0 2.4-2.4V6.9a2.4 2.4 0 0 0-2.4-2.4H15" /><path d="M9.4 2.8h5.2v3.4H9.4z" /><path d="m9.2 14 2 2 3.8-4" /></>,
  invoices: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9.4 8.6h5.2M9.4 12.6h5.2" /></>,
  support: <><path d="M4.5 14.5v-2.3a7.5 7.5 0 0 1 15 0v2.3" /><path d="M4.5 13h1.6a1 1 0 0 1 1 1v3.4a1 1 0 0 1-1 1H4.5zM19.5 13h-1.6a1 1 0 0 0-1 1v3.4a1 1 0 0 0 1 1h1.6z" /></>,
  settings: <><circle cx="12" cy="12" r="8.6" /><path d="M3.4 12h17.2" /><path d="M12 3.4c2.2 2.3 3.4 5.4 3.4 8.6s-1.2 6.3-3.4 8.6c-2.2-2.3-3.4-5.4-3.4-8.6S9.8 5.7 12 3.4Z" /></>,
  search: <><circle cx="11" cy="11" r="6.6" /><path d="m16 16 4.4 4.4" /></>,
  bell: <><path d="M18 9.4a6 6 0 1 0-12 0c0 6-2.6 6.4-2.6 8.2h17.2C20.6 15.8 18 15.4 18 9.4Z" /><path d="M13.9 20.6a2.2 2.2 0 0 1-3.8 0" /></>,
  plus: <path d="M12 5.6v12.8M5.6 12h12.8" />,
  close: <path d="m6.5 6.5 11 11m0-11-11 11" />,
  arrow: <><path d="M4.8 12h14.4" /><path d="m13.4 6.2 5.8 5.8-5.8 5.8" /></>,
  wallet: <><rect x="3.2" y="6.2" width="17.6" height="12.6" rx="3" /><circle cx="16.4" cy="12.5" r="1.6" /></>,
  clock: <><circle cx="12" cy="12" r="8.6" /><path d="M12 7.2V12l3.2 2" /></>,
  check: <><circle cx="12" cy="12" r="8.6" /><path d="m8.4 12.2 2.4 2.4 4.8-5" /></>,
  receipt: <><path d="M6.5 3.4h11v17.2l-2.75-1.7-2.75 1.7-2.75-1.7-2.75 1.7V3.4Z" /><path d="M9.6 8.6h4.8M9.6 12.4h4.8" /></>,
  file: <><path d="M13.4 3.4H7.6a2 2 0 0 0-2 2v13.2a2 2 0 0 0 2 2h8.8a2 2 0 0 0 2-2V8.4Z" /><path d="M13.4 3.4v5h5" /></>,
  spark: <path d="M12 3.4c.5 4.3 1.8 5.6 6.1 6.1-4.3.5-5.6 1.8-6.1 6.1-.5-4.3-1.8-5.6-6.1-6.1 4.3-.5 5.6-1.8 6.1-6.1Z" />,
  draft: <><path d="M4.4 19.6h15.2" /><path d="M16.1 4.9a1.9 1.9 0 0 1 2.7 2.7l-8.5 8.5-3.6.9.9-3.6Z" /></>,
};

function Icon({ name, size = 20 }: { name: keyof typeof paths | string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const tints = ["var(--peri)", "var(--mist)", "var(--blush)"];
function initials(name: string) { return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase(); }

/* ---------------------------------------------------------------- shell */

export default function Home() {
  const [section, setSection] = useState<"claims" | "review" | "invoices">("claims");
  const [claims, setClaims] = useState(initialClaims);
  const [query, setQuery] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);
  const [showTemplate, setShowTemplate] = useState(false);
  const [showReviewHistory, setShowReviewHistory] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeClaim, setActiveClaim] = useState<Claim | null>(null);

  const myClaims = useMemo(() => claims.filter((claim) => claim.submittedBy === "You"), [claims]);
  const pending = useMemo(() => claims.filter((claim) => claim.status === "Pending review"), [claims]);

  const q = query.trim().toLowerCase();
  const match = (claim: Claim) => !q || [claim.merchant, claim.id, claim.category, claim.submittedBy, claim.status].some((field) => field.toLowerCase().includes(q));
  const invoiceMatches = !q || ["technova solutions sdn. bhd.", "nex-2026-08-draft-03", "ai workflow design & implementation"].some((field) => field.includes(q));

  function notify(message: string) { setNotice(message); window.setTimeout(() => setNotice(null), 3200); }
  function submitClaim() { setClaims([{ id: `CLM-${2410 + claims.length}`, merchant: "Nasi Lemak Village Park", date: "14 Aug 2026", amount: 24.8, category: "Client meeting", status: "Pending review", submittedBy: "You" }, ...claims]); setShowUpload(false); notify("Claim submitted for admin review."); }
  function decideClaim(status: ClaimStatus) { if (!activeClaim) return; setClaims((current) => current.map((claim) => claim.id === activeClaim.id ? { ...claim, status, note: status === "Needs information" ? "Please confirm the business purpose." : undefined } : claim)); setActiveClaim(null); notify(status === "Approved" ? "Claim approved and recorded in history." : "Claim sent back with a request for information."); }

  const heading = section === "claims"
    ? { title: "Hello, Aina", copy: "Submit expenses, follow every review, and keep receipts in one place." }
    : section === "review"
      ? { title: "Review queue", copy: "Review submitted expenses with the original receipt and a complete audit trail." }
      : { title: "Invoices", copy: "Create branded MYR documents, preview them, then issue final PDFs with confidence." };
  const placeholder = section === "invoices" ? "Search invoices..." : "Search claims...";

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">N</span><span>Nexor <b>Ops</b></span></div>
      <div className="identity">
        <span className="identity-avatar">AR</span>
        <span className="identity-text"><strong>Aina Rahman</strong><small>aina@ainexor.com</small></span>
      </div>
      <nav aria-label="Main navigation">
        <p className="nav-label">FINANCE WORKSPACE</p>
        <button className={section === "claims" ? "nav-item active" : "nav-item"} aria-label="My Claims" aria-current={section === "claims"} onClick={() => setSection("claims")}><Icon name="claims" /><span className="label">My Claims</span></button>
        <button className={section === "review" ? "nav-item active" : "nav-item"} aria-label={`Review, ${pending.length} pending`} aria-current={section === "review"} onClick={() => setSection("review")}><Icon name="review" /><span className="label">Review</span>{pending.length > 0 && <em className="count">{pending.length}</em>}</button>
        <button className={section === "invoices" ? "nav-item active" : "nav-item"} aria-label="Invoices" aria-current={section === "invoices"} onClick={() => setSection("invoices")}><Icon name="invoices" /><span className="label">Invoices</span></button>
      </nav>
      <div className="sidebar-end">
        <button className="nav-item" aria-label="Support"><Icon name="support" /><span className="label">Support</span></button>
        <button className="nav-item" aria-label="Workspace"><Icon name="settings" /><span className="label">Workspace</span></button>
      </div>
    </aside>

    <section className="stage">
      {notice && <div className="toast" role="status"><Icon name="check" size={18} />{notice}</div>}

      <header className="stage-head">
        <h1>{heading.title}</h1>
        <p>{heading.copy}</p>
      </header>

      <div className="stage-tools">
        <label className="search">
          <Icon name="search" />
          <span className="sr-only">{placeholder}</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} />
          {query && <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search"><Icon name="close" size={14} /></button>}
        </label>
        <button className="bell" onClick={() => setSection("review")} aria-label={`Notifications: ${pending.length} claims awaiting review`}>
          <Icon name="bell" />
          {pending.length > 0 && <span className="dot" />}
        </button>
      </div>

      <div className="stage-main">
        {section === "claims" && <ClaimsHome claims={myClaims.filter(match)} filtered={q.length > 0} onUpload={() => setShowUpload(true)} />}
        {section === "review" && <ReviewHome claims={claims.filter(match)} pending={pending} filtered={q.length > 0} onOpen={setActiveClaim} onHistory={() => setShowReviewHistory(true)} />}
        {section === "invoices" && <InvoicesHome visible={invoiceMatches} onCreate={() => setShowInvoice(true)} onPreview={() => setShowInvoicePreview(true)} onTemplate={() => setShowTemplate(true)} />}
      </div>

      <div className="stage-aside">
        {section === "claims" && <>
          <FocusPanel title="This month" action={{ label: "New claim", onClick: () => setShowUpload(true) }} owner="Aina Rahman" amount="RM 150.80" left="Submitted · August 2026" right={`${myClaims.length} claims`} />
          <ActivityPanel title="Claim history" rows={myClaims} onOpen={() => setShowReviewHistory(true)} />
        </>}
        {section === "review" && <>
          <FocusPanel title="Awaiting you" owner="Review queue" amount={String(pending.length)} left="Claims needing a decision" right="Live" cta={{ label: "Review next claim", onClick: () => pending[0] && setActiveClaim(pending[0]) }} />
          <ActivityPanel title="Decisions" rows={claims.filter((claim) => claim.status !== "Pending review")} onOpen={() => setShowReviewHistory(true)} />
        </>}
        {section === "invoices" && <>
          <FocusPanel title="Latest draft" action={{ label: "Create invoice", onClick: () => setShowInvoice(true) }} owner="TechNova Solutions" amount="RM 4,800.00" left="NEX-2026-08-DRAFT-03" right="Not issued" cta={{ label: "Open preview", onClick: () => setShowInvoicePreview(true) }} />
          <section className="soft-panel">
            <header><h2>Template</h2></header>
            <div className="activity">
              <div className="activity-row">
                <span className="activity-glyph"><Icon name="file" size={18} /></span>
                <span className="activity-text"><strong>Official Nexor template</strong><small>PDF · version 1.0</small></span>
              </div>
            </div>
            <button className="secondary" style={{ width: "100%", marginTop: 14 }} onClick={() => setShowTemplate(true)}>View current template</button>
          </section>
        </>}
      </div>
    </section>

    {showUpload && <ClaimModal onClose={() => setShowUpload(false)} onSubmit={submitClaim} />}
    {activeClaim && <ReviewModal claim={activeClaim} onClose={() => setActiveClaim(null)} onDecide={decideClaim} />}
    {showInvoice && <InvoiceModal onClose={() => setShowInvoice(false)} onCreate={() => { setShowInvoice(false); setShowInvoicePreview(true); notify("Draft invoice created. Review the preview before issuing it."); }} />}
    {showInvoicePreview && <InvoicePreviewModal onClose={() => setShowInvoicePreview(false)} onApprove={() => { setShowInvoicePreview(false); notify("Invoice accepted. Final PDF and email draft are ready."); }} />}
    {showTemplate && <InvoiceTemplateModal onClose={() => setShowTemplate(false)} />}
    {showReviewHistory && <ReviewHistoryModal claims={claims} onClose={() => setShowReviewHistory(false)} />}
  </main>;
}

/* ---------------------------------------------------------------- sections */

function ClaimsHome({ claims, filtered, onUpload }: { claims: Claim[]; filtered: boolean; onUpload: () => void }) {
  return <>
    <section className="stat-row" aria-label="Summary">
      <Stat tone="peri" icon="wallet" label="Submitted" period="August 2026" value="RM 150.80" />
      <Stat tone="mist" icon="clock" label="Awaiting review" period="August 2026" value="RM 18.90" />
      <Stat tone="blush" icon="check" label="Approved" period="August 2026" value="RM 126.00" />
    </section>

    <section>
      <div className="section-head">
        <h2>My claims</h2>
        <button className="icon-action" onClick={onUpload} aria-label="New claim"><Icon name="plus" /></button>
      </div>
      {claims.length > 0 && <>
        <p className="mini-label" style={{ marginTop: 22 }}>Latest activity</p>
        <div className="chip-row">
          {claims.slice(0, 3).map((claim, index) => <div className="chip" key={claim.id}>
            <span className="chip-avatar" style={{ background: tints[index % tints.length] }}>{initials(claim.merchant)}</span>
            <span className="chip-text"><strong>{claim.merchant}</strong><small>{money.format(claim.amount)} · {claim.id}</small></span>
          </div>)}
        </div>
      </>}
    </section>

    <section className="panel">
      <div className="panel-heading">
        <div><h2>Full history</h2><p>Everything you submitted, with its latest status.</p></div>
      </div>
      <ClaimsTable claims={claims} filtered={filtered} />
    </section>

    <section className="hint">
      <span className="hint-glyph"><Icon name="spark" /></span>
      <div><strong>Receipt tip</strong><p>Take a clear photo showing the merchant, date, and total. You can correct OCR details before you submit.</p></div>
    </section>
  </>;
}

function ReviewHome({ claims, pending, filtered, onOpen, onHistory }: { claims: Claim[]; pending: Claim[]; filtered: boolean; onOpen: (claim: Claim) => void; onHistory: () => void }) {
  const claimants = Array.from(new Set(claims.map((claim) => claim.submittedBy)));
  return <>
    <section>
      <div className="section-head">
        <div>
          <h2>Pending review</h2>
          <p>Decisions are recorded immediately and cannot be changed without an audit entry.</p>
        </div>
        <div className="section-head-actions">
          <button className="secondary" onClick={onHistory}>Review history</button>
        </div>
      </div>
      {claimants.length > 0 && <>
        <p className="mini-label" style={{ marginTop: 22 }}>Claimants in this queue</p>
        <div className="chip-row">
          {claimants.slice(0, 3).map((person, index) => <div className="chip" key={person}>
            <span className="chip-avatar" style={{ background: tints[index % tints.length] }}>{initials(person === "You" ? "Aina Rahman" : person)}</span>
            <span className="chip-text"><strong>{person}</strong><small>{claims.filter((claim) => claim.submittedBy === person).length} claims in view</small></span>
          </div>)}
        </div>
      </>}
    </section>

    <section className="panel">
      <div className="panel-heading">
        <div><h2>Waiting on you</h2><p>Claimants cannot see each other&rsquo;s records. You cannot decide your own claim.</p></div>
      </div>
      <ClaimsTable claims={claims.filter((claim) => claim.status === "Pending review")} filtered={filtered} admin onOpen={onOpen} />
    </section>

    <section className="panel">
      <div className="panel-heading">
        <div><h2>Decision history</h2><p>Latest review actions across the workspace.</p></div>
        <button className="text-button" onClick={onHistory}>Open audit log <Icon name="arrow" size={15} /></button>
      </div>
      <ClaimsTable claims={claims.filter((claim) => claim.status !== "Pending review")} filtered={filtered} />
    </section>
  </>;
}

function InvoicesHome({ visible, onCreate, onPreview, onTemplate }: { visible: boolean; onCreate: () => void; onPreview: () => void; onTemplate: () => void }) {
  return <>
    <section className="stat-row" aria-label="Summary">
      <Stat tone="peri" icon="draft" label="Drafts" period="Ready for review" value="3" />
      <Stat tone="mist" icon="check" label="Issued" period="August 2026" value="RM 28,460" />
      <Stat tone="blush" icon="clock" label="Awaiting payment" period="4 invoices" value="RM 8,720" />
    </section>

    <section>
      <div className="section-head">
        <h2>Documents</h2>
        <div className="section-head-actions">
          <button className="secondary" onClick={onTemplate}>Current template</button>
          <button className="icon-action" onClick={onCreate} aria-label="Create invoice"><Icon name="plus" /></button>
        </div>
      </div>
    </section>

    <section className="panel">
      <div className="panel-heading">
        <div><h2>Latest invoice</h2><p>Drafts are never sent automatically.</p></div>
        <span className="draft-tag">DRAFT PREVIEW</span>
      </div>
      {visible ? <div className="invoice-card">
        <div>
          <p className="doc-no">NEX-2026-08-DRAFT-03</p>
          <h3>TechNova Solutions Sdn. Bhd.</h3>
          <p>AI workflow design &amp; implementation</p>
        </div>
        <div className="invoice-total">
          <span>Total due</span>
          <strong>RM 4,800.00</strong>
          <button className="secondary" onClick={onPreview}>Open preview</button>
        </div>
      </div> : <div className="empty">
        <span className="empty-glyph"><Icon name="file" /></span>
        <strong>No documents match your search</strong>
        <p>Try a client name such as TechNova, or a document number like NEX-2026-08.</p>
      </div>}
    </section>

    <section className="hint">
      <span className="hint-glyph"><Icon name="spark" /></span>
      <div><strong>Final-number safeguard</strong><p>A final number such as NEX-2026-08-0001 is allocated only after approval, preventing duplicate issued invoices.</p></div>
    </section>
  </>;
}

/* ---------------------------------------------------------------- pieces */

function Stat({ tone, icon, label, period, value }: { tone: "peri" | "mist" | "blush"; icon: string; label: string; period: string; value: string }) {
  return <article className={`stat stat-${tone}`}>
    <span className="stat-glyph"><Icon name={icon} size={22} /></span>
    <h3>{label}</h3>
    <p className="stat-period">{period}</p>
    <strong>{value}</strong>
  </article>;
}

function FocusPanel({ title, action, owner, amount, left, right, cta }: { title: string; action?: { label: string; onClick: () => void }; owner: string; amount: string; left: string; right: string; cta?: { label: string; onClick: () => void } }) {
  return <section className="soft-panel">
    <header>
      <h2>{title}</h2>
      {action && <button className="icon-action on-soft" onClick={action.onClick} aria-label={action.label}><Icon name="plus" /></button>}
    </header>
    <div className="focus-card">
      <div className="focus-card-top"><span>{owner}</span><span className="focus-marks"><i /><i /></span></div>
      <strong>{amount}</strong>
      <footer><span>{left}</span><span>{right}</span></footer>
    </div>
    {cta && <button className="focus-action" onClick={cta.onClick}>{cta.label}</button>}
  </section>;
}

function ActivityPanel({ title, rows, onOpen }: { title: string; rows: Claim[]; onOpen: () => void }) {
  return <section className="soft-panel">
    <header>
      <h2>{title}</h2>
      <button className="text-button" onClick={onOpen}>View all</button>
    </header>
    <div className="activity">
      {rows.length === 0 && <p className="mini-label" style={{ padding: "6px" }}>Nothing recorded yet.</p>}
      {rows.slice(0, 4).map((claim) => <div className="activity-row" key={claim.id}>
        <span className="activity-glyph"><Icon name="receipt" size={18} /></span>
        <span className="activity-text"><strong>{claim.merchant}</strong><small>{claim.date} · {claim.status}</small></span>
        <span className="activity-amount">{money.format(claim.amount)}</span>
      </div>)}
    </div>
  </section>;
}

function ClaimsTable({ claims, filtered, admin, onOpen }: { claims: Claim[]; filtered?: boolean; admin?: boolean; onOpen?: (claim: Claim) => void }) {
  if (claims.length === 0) return <div className="empty">
    <span className="empty-glyph"><Icon name="receipt" /></span>
    <strong>{filtered ? "No claims match your search" : "No claims here yet"}</strong>
    <p>{filtered ? "Search by merchant, claim number, category, or status." : "Submitted claims appear here with their review status."}</p>
  </div>;
  return <div className="table-wrap">
    <table>
      <thead><tr><th>Claim</th>{admin && <th>Claimant</th>}<th>Date</th><th>Category</th><th>Amount</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
      <tbody>{claims.map((claim) => <tr key={claim.id}>
        <td><strong>{claim.merchant}</strong><small>{claim.id}</small></td>
        {admin && <td>{claim.submittedBy}</td>}
        <td>{claim.date}</td>
        <td>{claim.category}</td>
        <td className="amount">{money.format(claim.amount)}</td>
        <td><Status status={claim.status} /></td>
        <td className="row-end">{admin && claim.status === "Pending review"
          ? <button className="review-link" onClick={() => onOpen?.(claim)}>Review</button>
          : <button className="ellipsis" aria-label={`More options for ${claim.merchant}`}>•••</button>}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

function Status({ status }: { status: ClaimStatus }) {
  const cls = status === "Approved" ? "approved" : status === "Pending review" ? "pending" : "needs";
  return <span className={`status ${cls}`}>{status}</span>;
}

/* ---------------------------------------------------------------- modals */

function ClaimModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: () => void }) {
  return <div className="modal-backdrop"><div className="modal">
    <button className="close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
    <p className="eyebrow">NEW CLAIM</p>
    <h2>Review your receipt</h2>
    <p className="modal-copy">OCR extracted these details from your upload. Please check them before submitting.</p>
    <div className="receipt-row">
      <div className="receipt-thumb">RECEIPT<b>RM 24.80</b></div>
      <div><strong>receipt-14-aug.jpg</strong><small>Uploaded successfully · OCR complete</small></div>
    </div>
    <div className="form-grid">
      <label>Merchant<input defaultValue="Nasi Lemak Village Park" /></label>
      <label>Date<input defaultValue="14 Aug 2026" /></label>
      <label>Amount (MYR)<input defaultValue="24.80" /></label>
      <label>Category<select defaultValue="Client meeting"><option>Client meeting</option><option>Transport</option><option>Software</option></select></label>
    </div>
    <div className="modal-actions">
      <button className="secondary" onClick={onClose}>Save as draft</button>
      <button className="primary" onClick={onSubmit}>Submit for review</button>
    </div>
  </div></div>;
}

function ReviewModal({ claim, onClose, onDecide }: { claim: Claim; onClose: () => void; onDecide: (status: ClaimStatus) => void }) {
  return <div className="modal-backdrop"><div className="modal review-modal">
    <button className="close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
    <p className="eyebrow">CLAIM REVIEW · {claim.id}</p>
    <h2>{claim.merchant}</h2>
    <div className="review-detail">
      <div className="receipt-large"><span>ORIGINAL RECEIPT</span><b>{money.format(claim.amount)}</b><small>{claim.date}</small></div>
      <div>
        <dl>
          <div><dt>Claimant</dt><dd>{claim.submittedBy}</dd></div>
          <div><dt>Category</dt><dd>{claim.category}</dd></div>
          <div><dt>OCR confidence</dt><dd><span className="confidence">94% verified</span></dd></div>
        </dl>
        <label>Decision note<textarea placeholder="Add a note for the claimant (required for denial)" /></label>
      </div>
    </div>
    <div className="modal-actions split">
      <button className="danger" onClick={() => onDecide("Needs information")}>Request information</button>
      <div>
        <button className="secondary" onClick={() => onDecide("Needs information")}>Deny</button>
        <button className="primary" onClick={() => onDecide("Approved")}>Approve claim</button>
      </div>
    </div>
  </div></div>;
}

function InvoiceModal({ onClose, onCreate }: { onClose: () => void; onCreate: () => void }) {
  const [documentType, setDocumentType] = useState<"quotation" | "invoice">("quotation"); const [company, setCompany] = useState(""); const [address, setAddress] = useState(""); const [title, setTitle] = useState(""); const [duration, setDuration] = useState(""); const [unitCost, setUnitCost] = useState(""); const [quantity, setQuantity] = useState("1"); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const total = (Number(unitCost.replace(/,/g, "")) || 0) * (Number(quantity) || 0);
  async function create() { setSaving(true); setError(""); const response = await fetch("/api/invoices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ documentType, company, address, trainingTitle: title, trainingDuration: duration, unitCost: Number(unitCost.replace(/,/g, "")), quantity: Number(quantity) }) }); setSaving(false); if (!response.ok) { setError((await response.json()).error || "Could not create draft."); return; } onCreate(); }
  return <div className="modal-backdrop"><div className="modal">
    <button className="close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
    <p className="eyebrow">NEW DOCUMENT</p>
    <h2>Create quotation or invoice</h2>
    <p className="modal-copy">The system assigns the next number, customer ID, issue date, and one-month validity automatically.</p>
    <div className="form-grid">
      <label>Document type<select value={documentType} onChange={(event) => setDocumentType(event.target.value as "quotation" | "invoice")}><option value="quotation">Quotation</option><option value="invoice">Invoice</option></select></label>
      <label>Company<input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company (Malaysia) Sdn. Bhd." /></label>
      <label className="full-field">Company address<textarea value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Paste address; it will be arranged into four lines." /></label>
      <label>Training title<input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label>Training duration<input value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="e.g. 2 Days" /></label>
      <label>Unit cost (MYR)<input value={unitCost} onChange={(event) => setUnitCost(event.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" /></label>
      <label>Quantity<input value={quantity} onChange={(event) => setQuantity(event.target.value.replace(/\D/g, ""))} inputMode="numeric" /></label>
    </div>
    <p className="modal-copy" style={{ marginBottom: 0 }}>Calculated amount: <strong>{money.format(total)}</strong></p>
    {error && <p className="form-error">{error}</p>}
    <div className="modal-actions">
      <button className="secondary" onClick={onClose}>Cancel</button>
      <button className="primary" disabled={saving} onClick={create}>{saving ? "Creating…" : "Create draft"}</button>
    </div>
  </div></div>;
}

function InvoicePreviewModal({ onClose, onApprove }: { onClose: () => void; onApprove: () => void }) {
  return <div className="modal-backdrop"><div className="modal invoice-modal">
    <button className="close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
    <div className="preview-top">
      <div><p className="eyebrow">DRAFT PREVIEW</p><h2>Invoice draft</h2></div>
      <span className="draft-tag">DRAFT · NOT ISSUED</span>
    </div>
    <p className="modal-copy">This draft uses the same approved invoice template shown in Template settings.</p>
    <img className="template-page" src="/official-quotation-template.png" alt="Official Nexor invoice template" />
    <div className="modal-actions">
      <button className="secondary" onClick={onClose}>Edit draft</button>
      <button className="primary" onClick={onApprove}>Accept &amp; generate final PDF</button>
    </div>
  </div></div>;
}

function InvoiceTemplateModal({ onClose }: { onClose: () => void }) {
  const [templateName, setTemplateName] = useState("Official Nexor invoice template"); const [saving, setSaving] = useState(false); const [message, setMessage] = useState("");
  async function replaceTemplate(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") { setMessage("Please select a PDF file."); event.target.value = ""; return; }
    setSaving(true); setMessage(""); const body = new FormData(); body.append("template", file); const response = await fetch("/api/invoice-template", { method: "POST", body }); setSaving(false); if (!response.ok) { setMessage("Could not save the new template. Please try again."); return; } setTemplateName(file.name); setMessage("New template saved. It will be used for the next approved template update.");
  }
  return <div className="modal-backdrop"><div className="modal invoice-modal">
    <button className="close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
    <div className="preview-top">
      <div><p className="eyebrow">CURRENT APPROVED TEMPLATE</p><h2>Official invoice template</h2></div>
      <span className="draft-tag">TEMPLATE v1.0</span>
    </div>
    <p className="modal-copy">The original document is rendered in the app without browser PDF controls.</p>
    <div className="template-upload">
      <div><strong>{templateName}</strong><small>{message || "PDF only · Upload a new document when the template changes."}</small></div>
      <label className="secondary upload-button">{saving ? "Saving…" : "Replace template"}<input type="file" accept="application/pdf" disabled={saving} onChange={replaceTemplate} /></label>
    </div>
    <img className="template-page" src="/official-quotation-template.png" alt="Official Nexor invoice template" />
    <div className="modal-actions"><button className="primary" onClick={onClose}>Done</button></div>
  </div></div>;
}

function ReviewHistoryModal({ claims, onClose }: { claims: Claim[]; onClose: () => void }) {
  const reviewed = claims.filter((claim) => claim.status !== "Pending review");
  return <div className="modal-backdrop"><div className="modal review-modal">
    <button className="close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
    <p className="eyebrow">ADMIN AUDIT LOG</p>
    <h2>Review history</h2>
    <p className="modal-copy">All accepted, denied, and information-requested claims. Decisions are retained for audit.</p>
    <ClaimsTable claims={reviewed} admin />
    <div className="modal-actions"><button className="primary" onClick={onClose}>Done</button></div>
  </div></div>;
}
