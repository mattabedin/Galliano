// screens-payroll.jsx — Payroll + PDF preview + Profitability + Expenses

function PayrollScreen({ state, setState }) {
  const [toast, showToast] = useToast();
  const [selected, setSelected] = React.useState(null);

  const allLines = state.invoices.flatMap((inv) => inv.lines.map((l) => ({ ...l, invNum: inv.number, client: inv.client })));
  const approved = allLines.filter((l) => l.status === 'approved');

  // Group by sub
  const bySub = state.subs.map((sub) => {
    const lines = approved.filter((l) => l.sub === sub.id);
    const total = lines.reduce((s, l) => s + lineLabor(l), 0);
    return { sub, lines, total };
  }).filter((x) => x.lines.length > 0);

  const grandTotal = bySub.reduce((s, x) => s + x.total, 0);

  const runPayroll = () => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => ({
        ...inv,
        lines: inv.lines.map((l) => l.status === 'approved' ? { ...l, status: 'paid' } : l),
      })),
    }));
    showToast(`Payroll generated · ${fmt$(grandTotal)} across ${bySub.length} subcontractors`, 'success');
  };

  return (
    <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <Btn variant="secondary" size="md" icon={<Icon.download />}>Export all as PDF</Btn>
        <Btn variant="primary" size="md" icon={<Icon.payroll />} onClick={runPayroll} disabled={bySub.length === 0}>
          Generate payroll · {fmt$(grandTotal)}
        </Btn>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: 14, alignItems: 'start' }}>
        <Card pad={0}>
          <div style={{ padding: '14px 20px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 20px', gap: 12, fontSize: 10.5, color: '#8a8780', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            <div>Subcontractor</div>
            <div style={{ textAlign: 'right' }}>Items</div>
            <div style={{ textAlign: 'right' }}>Expenses</div>
            <div style={{ textAlign: 'right' }}>Pay</div>
            <div />
          </div>
          <Divider />
          {bySub.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: '#a8a49c', fontSize: 13 }}>
              No approved items for this week
            </div>
          )}
          {bySub.map(({ sub, lines, total }, i) => {
            const exp = lines.reduce((s, l) => s + (l.expenses || 0), 0);
            return (
              <div key={sub.id} onClick={() => setSelected({ sub, lines, total })}
                style={{
                  padding: '14px 20px',
                  display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 20px', gap: 12,
                  alignItems: 'center',
                  borderBottom: i < bySub.length - 1 ? '1px solid #f4f2ec' : 'none',
                  cursor: 'pointer',
                  background: selected?.sub.id === sub.id ? '#fafaf8' : '#fff',
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar sub={sub} size={32} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>{sub.name}</div>
                    <div style={{ fontSize: 11, color: '#8a8780' }}>{sub.trade}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{lines.length}</div>
                <div style={{ textAlign: 'right', fontSize: 13, fontVariantNumeric: 'tabular-nums', color: '#6b6860' }}>{fmt$(exp)}</div>
                <div style={{ textAlign: 'right', fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt$(total)}</div>
                <Icon.chevronR style={{ color: '#b8b5ae' }} />
              </div>
            );
          })}
          {bySub.length > 0 && (
            <>
              <Divider />
              <div style={{ padding: '14px 20px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 20px', gap: 12, alignItems: 'center' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>Total</div>
                <div />
                <div />
                <div style={{ textAlign: 'right', fontSize: 16, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt$(grandTotal)}</div>
                <div />
              </div>
            </>
          )}
        </Card>

        {selected && <PayStubPreview entry={selected} onClose={() => setSelected(null)} showToast={showToast} />}
      </div>
      {toast}
    </div>
  );
}

function PayStubPreview({ entry, onClose, showToast }) {
  const { sub, lines, total } = entry;
  const exp = lines.reduce((s, l) => s + (l.expenses || 0), 0);

  return (
    <Card pad={0} style={{ position: 'sticky', top: 0 }}>
      <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, color: '#8a8780' }}>Pay summary preview</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 1 }}>{sub.name}</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <Btn variant="secondary" size="sm" icon={<Icon.download />} onClick={() => showToast('Downloaded PDF', 'success')}>PDF</Btn>
          <Btn variant="ghost" size="sm" onClick={onClose}><Icon.x /></Btn>
        </div>
      </div>
      <Divider />

      {/* Paper-like PDF preview */}
      <div style={{ padding: 20, background: '#f4f2ec' }}>
        <div style={{
          background: '#fff', borderRadius: 4,
          boxShadow: '0 4px 20px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.08)',
          padding: 32, fontFamily: 'Georgia, serif',
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: 18, borderBottom: '2px solid #1a1814' }}>
            <div>
              <div style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8a8780', fontFamily: 'ui-monospace, monospace' }}>Payroll summary</div>
              <div style={{ fontSize: 20, fontWeight: 600, marginTop: 6, letterSpacing: '-0.01em' }}>Galliano Enterprises, Ltd. Co.</div>
              <div style={{ fontSize: 11, color: '#6b6860', marginTop: 2, fontFamily: 'ui-monospace, monospace' }}>Week of Apr 20 — Apr 26, 2026</div>
            </div>
            <div style={{ textAlign: 'right', fontSize: 10.5, color: '#6b6860', fontFamily: 'ui-monospace, monospace', lineHeight: 1.6 }}>
              <div>PAY #{Math.floor(Math.random() * 900 + 100)}-{sub.id.toUpperCase()}</div>
              <div>Generated Apr 23, 2026</div>
            </div>
          </div>

          {/* Pay to */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 22 }}>
            <div>
              <div style={{ fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8a8780', fontFamily: 'ui-monospace, monospace' }}>Pay to</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{sub.name}</div>
              <div style={{ fontSize: 11, color: '#6b6860', marginTop: 2 }}>{sub.trade} · 1099 subcontractor</div>
            </div>
            <div>
              <div style={{ fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8a8780', fontFamily: 'ui-monospace, monospace' }}>Summary</div>
              <div style={{ fontSize: 11, color: '#1a1814', marginTop: 4, fontFamily: 'ui-monospace, monospace' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Completed items</span><span>{lines.length}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Labor total</span><span>{fmt$(total)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Pass-through expenses</span><span>{fmt$(exp)}</span></div>
              </div>
            </div>
          </div>

          {/* Line items */}
          <div style={{ marginTop: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, fontFamily: 'ui-monospace, monospace' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1a1814' }}>
                  <th style={{ textAlign: 'left', padding: '6px 0', fontSize: 9.5, letterSpacing: '0.1em', fontWeight: 600 }}>INVOICE</th>
                  <th style={{ textAlign: 'left', padding: '6px 0', fontSize: 9.5, letterSpacing: '0.1em', fontWeight: 600 }}>DESCRIPTION</th>
                  <th style={{ textAlign: 'right', padding: '6px 0', fontSize: 9.5, letterSpacing: '0.1em', fontWeight: 600 }}>PAY</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.id} style={{ borderBottom: '1px solid #ecebe6' }}>
                    <td style={{ padding: '8px 0', verticalAlign: 'top' }}>{l.invNum}</td>
                    <td style={{ padding: '8px 12px 8px 0', fontFamily: 'Georgia, serif', fontSize: 12 }}>
                      {l.desc}
                      <div style={{ fontSize: 10, color: '#8a8780', fontFamily: 'ui-monospace, monospace', marginTop: 2 }}>{l.client}</div>
                    </td>
                    <td style={{ padding: '8px 0', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt$(lineLabor(l))}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '2px solid #1a1814' }}>
                  <td colSpan={2} style={{ padding: '10px 0', fontSize: 11, fontWeight: 600 }}>TOTAL DUE</td>
                  <td style={{ padding: '10px 0', textAlign: 'right', fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums', fontFamily: 'Georgia, serif' }}>{fmt$(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style={{ marginTop: 28, fontSize: 9.5, color: '#8a8780', lineHeight: 1.6, fontFamily: 'ui-monospace, monospace' }}>
            Paid via ACH on Fri, Apr 25, 2026. Questions? Reply to pay@galliano.co. Retain for your 1099 records.
          </div>
        </div>
      </div>
    </Card>
  );
}

// ─── Profitability ────────────────────────────────────────────────────────
function ProfitabilityScreen({ state }) {
  const rows = state.invoices.map((inv) => ({ inv, t: invoiceTotals(inv) }));
  const tot = rows.reduce((a, { t }) => ({
    invoice: a.invoice + t.invoice, labor: a.labor + t.labor, expenses: a.expenses + t.expenses, profit: a.profit + t.profit,
  }), { invoice: 0, labor: 0, expenses: 0, profit: 0 });
  const margin = tot.profit / tot.invoice;

  return (
    <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        <StatCard label="Revenue" value={fmt$(tot.invoice)} sub="All open invoices" />
        <StatCard label="Labor" value={fmt$(tot.labor)} sub={`${((tot.labor / tot.invoice) * 100).toFixed(0)}% of revenue`} accent="#6b6860" />
        <StatCard label="Expenses" value={fmt$(tot.expenses)} sub={`${((tot.expenses / tot.invoice) * 100).toFixed(0)}% of revenue`} accent="#8a5a1a" />
        <StatCard label="Profit" value={fmt$(tot.profit)} sub={`${(margin * 100).toFixed(1)}% margin`} accent="#2f6848" />
      </div>

      <Card pad={0}>
        <div style={{ padding: '14px 20px 10px', fontSize: 13, fontWeight: 600 }}>Per-invoice breakdown</div>
        <Divider />
        <div>
          {rows.map(({ inv, t }, i) => {
            const labPct = (t.labor / t.invoice) * 100;
            const expPct = (t.expenses / t.invoice) * 100;
            const profPct = (t.profit / t.invoice) * 100;
            return (
              <div key={inv.id} style={{ padding: '14px 20px', borderBottom: i < rows.length - 1 ? '1px solid #f4f2ec' : 'none' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 80px', gap: 12, alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{inv.number}</div>
                    <div style={{ fontSize: 11, color: '#8a8780' }}>{inv.client} · {inv.lines.length} lines</div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{fmt$(t.invoice)}</div>
                  <div style={{ textAlign: 'right', fontSize: 13, fontVariantNumeric: 'tabular-nums', color: '#6b6860' }}>−{fmt$(t.labor)}</div>
                  <div style={{ textAlign: 'right', fontSize: 13, fontVariantNumeric: 'tabular-nums', color: '#6b6860' }}>−{fmt$(t.expenses)}</div>
                  <div style={{ textAlign: 'right', fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: t.profit > 0 ? '#2f6848' : '#a8442f' }}>{fmt$(t.profit)}</div>
                  <div style={{ fontSize: 11, color: '#6b6860', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{(t.margin * 100).toFixed(1)}%</div>
                </div>
                {/* Stacked bar */}
                <div style={{ marginTop: 10, display: 'flex', height: 6, borderRadius: 999, overflow: 'hidden', background: '#f4f2ec' }}>
                  <div style={{ width: `${labPct}%`, background: '#6b8cbf' }} />
                  <div style={{ width: `${expPct}%`, background: '#d89538' }} />
                  <div style={{ width: `${profPct}%`, background: '#4a8a6e' }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div style={{ display: 'flex', gap: 16, fontSize: 11.5, color: '#6b6860' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: '#6b8cbf' }}/>Labor</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: '#d89538' }}/>Expenses</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: '#4a8a6e' }}/>Profit</span>
      </div>
    </div>
  );
}

// ─── Expenses ─────────────────────────────────────────────────────────────
function ExpensesScreen({ state, setState }) {
  const [toast, showToast] = useToast();
  const [adding, setAdding] = React.useState(null);
  const [category, setCategory] = React.useState('Materials');
  const [amount, setAmount] = React.useState('');
  const [note, setNote] = React.useState('');

  const allLines = state.invoices.flatMap((inv) => inv.lines.map((l) => ({ ...l, invNum: inv.number, client: inv.client })));
  const withExpenses = allLines.filter((l) => (l.expenses || 0) > 0);

  const submit = () => {
    const amt = parseFloat(amount) || 0;
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => ({
        ...inv,
        lines: inv.lines.map((l) => l.id === adding.id ? { ...l, expenses: (l.expenses || 0) + amt } : l),
      })),
    }));
    showToast(`Added ${fmt$(amt)} ${category.toLowerCase()} expense`, 'success');
    setAdding(null); setAmount(''); setNote('');
  };

  return (
    <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Btn variant="primary" size="md" icon={<Icon.plus />} onClick={() => setAdding(allLines[0])}>Log expense</Btn>
      </div>

      <Card pad={0}>
        <div style={{ padding: '14px 20px 10px', display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr 1fr 1fr', gap: 12, fontSize: 10.5, color: '#8a8780', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          <div>Line item</div><div>Invoice</div><div style={{ textAlign: 'right' }}>Invoice $</div><div style={{ textAlign: 'right' }}>Expenses</div><div style={{ textAlign: 'right' }}>Impact</div>
        </div>
        <Divider />
        {withExpenses.map((l, i) => (
          <div key={l.id} style={{ padding: '12px 20px', display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr 1fr 1fr', gap: 12, alignItems: 'center', borderBottom: i < withExpenses.length - 1 ? '1px solid #f4f2ec' : 'none' }}>
            <div style={{ fontSize: 13 }}>{l.desc}</div>
            <div style={{ fontSize: 12, color: '#6b6860' }}>{l.invNum} · {l.client}</div>
            <div style={{ textAlign: 'right', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{fmt$(l.invoice)}</div>
            <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 500, fontVariantNumeric: 'tabular-nums', color: '#8a5a1a' }}>{fmt$(l.expenses)}</div>
            <div style={{ textAlign: 'right', fontSize: 12, color: '#6b6860', fontVariantNumeric: 'tabular-nums' }}>{((l.expenses / l.invoice) * 100).toFixed(1)}% of invoice</div>
          </div>
        ))}
      </Card>

      {adding && (
        <div onClick={() => setAdding(null)} style={{ position: 'absolute', inset: 0, background: 'rgba(26,24,20,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, backdropFilter: 'blur(4px)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 440, background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Log expense</div>
              <button onClick={() => setAdding(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Icon.x /></button>
            </div>
            <Divider />
            <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Line item">
                <select value={adding.id} onChange={(e) => setAdding(allLines.find((l) => l.id === e.target.value))}
                  style={{ width: '100%', height: 38, padding: '0 10px', border: '1px solid #dcd9d2', borderRadius: 8, fontSize: 13, fontFamily: 'inherit', background: '#fff' }}>
                  {allLines.map((l) => <option key={l.id} value={l.id}>{l.invNum} · {l.desc}</option>)}
                </select>
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Category">
                  <select value={category} onChange={(e) => setCategory(e.target.value)}
                    style={{ width: '100%', height: 38, padding: '0 10px', border: '1px solid #dcd9d2', borderRadius: 8, fontSize: 13, fontFamily: 'inherit', background: '#fff' }}>
                    {['Materials', 'Travel', 'Equipment rental', 'Permits', 'Other'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Amount">
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8a8780', fontSize: 13 }}>$</span>
                    <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00"
                      style={{ width: '100%', height: 38, padding: '0 10px 0 22px', border: '1px solid #dcd9d2', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' }} />
                  </div>
                </Field>
              </div>
              <Field label="Note (optional)">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Supplier, receipt number…"
                  style={{ width: '100%', height: 38, padding: '0 10px', border: '1px solid #dcd9d2', borderRadius: 8, fontSize: 13, fontFamily: 'inherit' }} />
              </Field>
            </div>
            <div style={{ padding: '14px 22px', borderTop: '1px solid #ecebe6', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Btn variant="secondary" onClick={() => setAdding(null)}>Cancel</Btn>
              <Btn variant="primary" onClick={submit}>Save expense</Btn>
            </div>
          </div>
        </div>
      )}
      {toast}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 11.5, fontWeight: 500, color: '#4a4740', display: 'block', marginBottom: 5 }}>{label}</label>
      {children}
    </div>
  );
}

Object.assign(window, { PayrollScreen, ProfitabilityScreen, ExpensesScreen });
