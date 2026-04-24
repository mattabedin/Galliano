// screens-admin.jsx — Admin screens: Dashboard, Invoices, Assignment board, Approvals, Payroll, Profitability, Expenses

// ─── Dashboard ─────────────────────────────────────────────────────────────
function AdminDashboard({ state, goto, accent = '#c94a2a' }) {
  const allLines = state.invoices.flatMap((i) => i.lines);
  const byStatus = (s) => allLines.filter((l) => l.status === s).length;

  const openWork = allLines.filter((l) => ['assigned', 'in_progress', 'submitted'].includes(l.status)).length;
  const awaitingApproval = byStatus('submitted');
  const unassigned = byStatus('unassigned');

  const weekApproved = allLines.filter((l) => l.status === 'approved');
  const weekPayroll = weekApproved.reduce((s, l) => s + lineLabor(l), 0);

  const totals = state.invoices.reduce((acc, inv) => {
    const t = invoiceTotals(inv);
    acc.invoice += t.invoice; acc.labor += t.labor; acc.expenses += t.expenses;
    return acc;
  }, { invoice: 0, labor: 0, expenses: 0 });
  const profit = totals.invoice - totals.labor - totals.expenses;
  const margin = profit / totals.invoice;

  const subStats = state.subs.map((s) => {
    const lines = allLines.filter((l) => l.sub === s.id);
    const pending = lines.filter((l) => ['assigned', 'in_progress'].includes(l.status)).length;
    const toBePaid = lines.filter((l) => l.status === 'approved').reduce((a, l) => a + lineLabor(l), 0);
    return { ...s, pending, toBePaid, total: lines.length };
  }).sort((a, b) => b.toBePaid - a.toBePaid);

  return (
    <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Hero stat — the ONE number that matters */}
      <div style={{
        background: 'linear-gradient(135deg, #1f1c18 0%, #2b2520 100%)',
        color: '#faf8f4', borderRadius: 16, padding: '26px 28px',
        display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 24, position: 'relative', overflow: 'hidden',
      }}>
        <div>
          <div style={{ fontSize: 10.5, opacity: 0.55, letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>Payroll this week</div>
          <div style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 64, fontWeight: 400, letterSpacing: '-0.02em', marginTop: 6, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
            {fmt$(weekPayroll)}
          </div>
          <div style={{ fontSize: 13, opacity: 0.7, marginTop: 10, display: 'flex', gap: 16 }}>
            <span><b style={{ color: '#faf8f4' }}>{weekApproved.length}</b> approved items</span>
            <span><b style={{ color: '#faf8f4' }}>{awaitingApproval}</b> pending review</span>
            <span style={{ opacity: 0.6 }}>Pays out Fri, Apr 25</span>
          </div>
          <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
            <Btn variant="primary" size="md" icon={<Icon.payroll />} onClick={() => goto('payroll')} style={{ background: accent, borderColor: accent }}>Review & run payroll</Btn>
            <Btn variant="ghost" size="md" icon={<Icon.upload />} onClick={() => goto('invoices')} style={{ color: '#faf8f4', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>Import invoices</Btn>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
          <div style={{ fontSize: 10.5, opacity: 0.55, letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>Distribution</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
            {subStats.filter((s) => s.toBePaid > 0).slice(0, 5).map((s) => {
              const pct = (s.toBePaid / weekPayroll) * 100 || 0;
              return (
                <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 70px', gap: 10, alignItems: 'center', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: 0.85 }}>
                    <Avatar sub={s} size={18} />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name.split(' ')[0]}</span>
                  </div>
                  <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: s.color, borderRadius: 999 }} />
                  </div>
                  <div style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', opacity: 0.85 }}>{fmt$(s.toBePaid)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Secondary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        <StatCard label="Open work items" value={openWork} sub={`${unassigned} to assign`} onClick={() => goto('board')} />
        <StatCard label="Awaiting approval" value={awaitingApproval} sub="Needs review" accent="#8a5a1a" onClick={() => goto('approvals')} />
        <StatCard label="Profit this period" value={fmt$(profit)} sub={`${(margin * 100).toFixed(1)}% margin`} accent="#2f6848" onClick={() => goto('profit')} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 14 }}>
        {/* Activity list */}
        <Card pad={0}>
          <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Recent activity</div>
            <button onClick={() => goto('approvals')} style={{ fontSize: 12, color: '#6b6860', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
              View all <Icon.chevronR />
            </button>
          </div>
          <Divider />
          <div>
            {allLines.filter((l) => ['submitted', 'in_progress', 'approved'].includes(l.status)).slice(0, 6).map((l, i, arr) => {
              const sub = subById(l.sub, state.subs);
              const inv = state.invoices.find((x) => x.lines.some((ll) => ll.id === l.id));
              return (
                <div key={l.id} style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: i < arr.length - 1 ? '1px solid #f4f2ec' : 'none' }}>
                  <Avatar sub={sub} size={28} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: '#1a1814', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <b style={{ fontWeight: 500 }}>{sub?.name}</b> · {l.desc}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 2 }}>
                      {inv?.number} · {inv?.client}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{fmt$(lineLabor(l))}</div>
                  <StatusPill status={l.status} size="sm" />
                </div>
              );
            })}
          </div>
        </Card>

        {/* Sub rankings */}
        <Card pad={0}>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Subcontractor earnings</div>
            <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 2 }}>Ready to be paid out this week</div>
          </div>
          <Divider />
          {subStats.slice(0, 6).map((s, i, arr) => (
            <div key={s.id} style={{ padding: '11px 20px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: i < arr.length - 1 ? '1px solid #f4f2ec' : 'none' }}>
              <Avatar sub={s} size={26} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 500 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: '#8a8780' }}>{s.trade} · {s.pending} in progress</div>
              </div>
              <div style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{fmt$(s.toBePaid)}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, accent = '#1a1814', onClick }) {
  const [h, setH] = React.useState(false);
  return (
    <div onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} onClick={onClick}
      style={{
        background: '#fff', border: '1px solid #ecebe6', borderRadius: 12, padding: 18,
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: h && onClick ? '0 4px 16px rgba(0,0,0,0.04)' : 'none',
        transition: 'box-shadow 150ms, border-color 150ms',
        borderColor: h && onClick ? '#dcd9d2' : '#ecebe6',
      }}>
      <div style={{ fontSize: 11, color: '#8a8780', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: '-0.02em', color: accent, marginTop: 10, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 4 }}>{sub}</div>
    </div>
  );
}

// ─── Invoices + line items ────────────────────────────────────────────────
function InvoicesScreen({ state, setState, goto }) {
  const [expanded, setExpanded] = React.useState(new Set([state.invoices[0].id]));
  const [showImport, setShowImport] = React.useState(false);

  const toggle = (id) => {
    const next = new Set(expanded);
    next.has(id) ? next.delete(id) : next.add(id);
    setExpanded(next);
  };

  return (
    <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
        <Btn variant="secondary" size="md" icon={<Icon.search />}>Search</Btn>
        <Btn variant="secondary" size="md" icon={<Icon.filter />}>Filter</Btn>
        <Btn variant="primary" size="md" icon={<Icon.upload />} onClick={() => setShowImport(true)}>Import</Btn>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {state.invoices.map((inv) => (
          <InvoiceRow key={inv.id} inv={inv} expanded={expanded.has(inv.id)} onToggle={() => toggle(inv.id)} subs={state.subs} goto={goto} />
        ))}
      </div>

      {showImport && <ImportModal onClose={() => setShowImport(false)} />}
    </div>
  );
}

function InvoiceRow({ inv, expanded, onToggle, subs, goto }) {
  const t = invoiceTotals(inv);
  const statusCount = inv.lines.reduce((acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc; }, {});

  return (
    <Card pad={0}>
      <div onClick={onToggle} style={{
        padding: '16px 20px', display: 'grid',
        gridTemplateColumns: '20px 1fr auto auto auto auto', gap: 16,
        alignItems: 'center', cursor: 'pointer',
      }}>
        <div style={{ color: '#8a8780', transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 150ms' }}>
          <Icon.chevron />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{inv.number}</span>
            <span style={{ fontSize: 10.5, color: '#8a8780', background: '#f4f2ec', padding: '2px 6px', borderRadius: 4, fontWeight: 500 }}>{inv.source}</span>
          </div>
          <div style={{ fontSize: 12.5, color: '#6b6860', marginTop: 3 }}>{inv.client} · {inv.address}</div>
        </div>
        <div style={{ fontSize: 11.5, color: '#6b6860' }}>
          <div>Issued {inv.issued.slice(5)}</div>
          <div style={{ color: '#8a8780' }}>Due {inv.due.slice(5)}</div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {Object.entries(statusCount).map(([s, n]) => (
            <span key={s} style={{
              fontSize: 11, padding: '2px 7px', borderRadius: 999,
              background: STATUS_META[s].bg, color: STATUS_META[s].fg, fontWeight: 500,
            }}>{n}</span>
          ))}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt$(t.invoice)}</div>
          <div style={{ fontSize: 11, color: t.profit > 0 ? '#2f6848' : '#a8442f', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
            {fmt$(t.profit)} profit ({(t.margin * 100).toFixed(0)}%)
          </div>
        </div>
        <Btn variant="ghost" size="sm"><Icon.dots /></Btn>
      </div>

      {expanded && (
        <>
          <Divider />
          <div style={{ padding: '6px 20px 14px 56px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
              <thead>
                <tr style={{ color: '#8a8780', fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 }}>
                  <th style={{ textAlign: 'left', padding: '10px 6px', width: 28 }}>#</th>
                  <th style={{ textAlign: 'left', padding: '10px 6px' }}>Description</th>
                  <th style={{ textAlign: 'left', padding: '10px 6px' }}>Assigned</th>
                  <th style={{ textAlign: 'right', padding: '10px 6px' }}>Invoice</th>
                  <th style={{ textAlign: 'right', padding: '10px 6px' }}>Labor</th>
                  <th style={{ textAlign: 'right', padding: '10px 6px' }}>Exp.</th>
                  <th style={{ textAlign: 'right', padding: '10px 6px' }}>Profit</th>
                  <th style={{ padding: '10px 6px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {inv.lines.map((l, i) => {
                  const sub = subById(l.sub, subs);
                  return (
                    <tr key={l.id} style={{ borderTop: '1px solid #f4f2ec' }}>
                      <td style={{ padding: '10px 6px', color: '#8a8780', fontVariantNumeric: 'tabular-nums' }}>{i + 1}</td>
                      <td style={{ padding: '10px 6px' }}>{l.desc}</td>
                      <td style={{ padding: '10px 6px' }}>
                        {sub ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <Avatar sub={sub} size={22} />
                            <span>{sub.name.split(' ')[0]} {sub.name.split(' ')[1][0]}.</span>
                          </div>
                        ) : <span style={{ color: '#a8a49c', fontStyle: 'italic' }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt$(l.invoice)}</td>
                      <td style={{ padding: '10px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#6b6860' }}>{fmt$(lineLabor(l))}</td>
                      <td style={{ padding: '10px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#6b6860' }}>{l.expenses ? fmt$(l.expenses) : '—'}</td>
                      <td style={{ padding: '10px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 500, color: lineProfit(l) > 0 ? '#2f6848' : '#a8442f' }}>{fmt$(lineProfit(l))}</td>
                      <td style={{ padding: '10px 6px' }}><StatusPill status={l.status} size="sm" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}

function ImportModal({ onClose }) {
  const [step, setStep] = React.useState(0);
  const [source, setSource] = React.useState('freshbooks');
  const steps = ['Source', 'Preview', 'Imported'];

  const next = () => step < 2 ? setStep(step + 1) : onClose();

  return (
    <div onClick={onClose} style={{
      position: 'absolute', inset: 0, background: 'rgba(26,24,20,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50,
      backdropFilter: 'blur(4px)',
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: 520, background: '#fff', borderRadius: 14,
        boxShadow: '0 24px 80px rgba(0,0,0,0.2)', overflow: 'hidden',
      }}>
        <div style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Import invoices</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><Icon.x /></button>
        </div>
        <div style={{ padding: '0 22px 6px', display: 'flex', gap: 4 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ flex: 1, height: 3, background: i <= step ? '#1a1814' : '#ecebe6', borderRadius: 999, transition: 'background 200ms' }} />
          ))}
        </div>
        <div style={{ padding: '22px', minHeight: 220 }}>
          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 13, color: '#6b6860' }}>Choose an import source</div>
              {[
                { v: 'freshbooks', label: 'FreshBooks', sub: 'Connected · last sync 2h ago' },
                { v: 'csv', label: 'CSV file', sub: 'Upload from your computer' },
                { v: 'quickbooks', label: 'QuickBooks', sub: 'Coming soon', disabled: true },
              ].map((o) => (
                <button key={o.v} onClick={() => !o.disabled && setSource(o.v)} disabled={o.disabled} style={{
                  padding: 14, textAlign: 'left', borderRadius: 10,
                  border: source === o.v ? '1.5px solid #1a1814' : '1px solid #ecebe6',
                  background: o.disabled ? '#fafaf8' : '#fff', cursor: o.disabled ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit', opacity: o.disabled ? 0.5 : 1,
                }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>{o.label}</div>
                  <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 3 }}>{o.sub}</div>
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div>
              <div style={{ fontSize: 13, color: '#6b6860', marginBottom: 10 }}>3 new invoices ready to import · 12 line items</div>
              <div style={{ border: '1px solid #ecebe6', borderRadius: 8, overflow: 'hidden' }}>
                {['INV-1028 · Oakview Estates · $4,200', 'INV-1029 · Riverside Labs · $2,850', 'INV-1030 · Thornton Ranch HOA · $1,640'].map((x, i) => (
                  <div key={i} style={{ padding: '10px 14px', fontSize: 13, borderBottom: i < 2 ? '1px solid #f4f2ec' : 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Icon.checkCircle style={{ color: '#2f6848' }} />
                    {x}
                  </div>
                ))}
              </div>
            </div>
          )}
          {step === 2 && (
            <div style={{ textAlign: 'center', padding: '30px 0' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#e8f1ec', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#2f6848' }}>
                <Icon.check style={{ width: 24, height: 24 }} />
              </div>
              <div style={{ fontSize: 16, fontWeight: 600, marginTop: 14 }}>3 invoices imported</div>
              <div style={{ fontSize: 13, color: '#6b6860', marginTop: 4 }}>12 new line items ready to assign</div>
            </div>
          )}
        </div>
        <div style={{ padding: '14px 22px', borderTop: '1px solid #ecebe6', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" onClick={next}>{step === 2 ? 'Done' : 'Continue'}</Btn>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AdminDashboard, InvoicesScreen, StatCard });
