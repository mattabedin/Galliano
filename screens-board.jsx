// screens-board.jsx — Assignment board (drag line items → subcontractors) + Approvals queue

function AssignmentBoard({ state, setState }) {
  const [toast, showToast] = useToast();
  const [draggingId, setDraggingId] = React.useState(null);
  const [overSub, setOverSub] = React.useState(null);

  const allLines = state.invoices.flatMap((inv) => inv.lines.map((l) => ({ ...l, invNum: inv.number, client: inv.client })));
  const unassigned = allLines.filter((l) => l.status === 'unassigned');
  const bySub = Object.fromEntries(state.subs.map((s) => [s.id, allLines.filter((l) => l.sub === s.id && l.status !== 'unassigned' && l.status !== 'paid')]));

  const assignLine = (lineId, subId) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => ({
        ...inv,
        lines: inv.lines.map((l) => l.id === lineId
          ? { ...l, sub: subId, status: l.status === 'unassigned' ? 'assigned' : l.status }
          : l),
      })),
    }));
    const sub = state.subs.find((s) => s.id === subId);
    showToast(`Assigned to ${sub.name}`, 'success');
  };

  const onDrop = (subId) => {
    if (draggingId) assignLine(draggingId, subId);
    setDraggingId(null);
    setOverSub(null);
  };

  return (
    <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <Btn variant="secondary" size="md" icon={<Icon.filter />}>All trades</Btn>
        <Btn variant="secondary" size="md">This week</Btn>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 14, flex: 1, minHeight: 0 }}>
        {/* Unassigned column */}
        <Card pad={0} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Unassigned</div>
              <div style={{ fontSize: 11, color: '#8a8780', marginTop: 2 }}>{unassigned.length} items · {fmt$(unassigned.reduce((s, l) => s + l.invoice, 0))} value</div>
            </div>
            <div style={{
              fontSize: 11, fontWeight: 600, padding: '2px 7px',
              background: '#fef4e6', color: '#8a5a1a', borderRadius: 999,
            }}>{unassigned.length}</div>
          </div>
          <Divider />
          <div style={{ padding: 12, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {unassigned.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', fontSize: 12, color: '#a8a49c' }}>
                All items assigned ✓
              </div>
            ) : unassigned.map((l) => (
              <div key={l.id}
                draggable
                onDragStart={() => setDraggingId(l.id)}
                onDragEnd={() => { setDraggingId(null); setOverSub(null); }}
                style={{
                  padding: 12, border: '1px solid #ecebe6', borderRadius: 10, background: '#fff',
                  cursor: 'grab', opacity: draggingId === l.id ? 0.4 : 1,
                  boxShadow: draggingId === l.id ? '0 8px 24px rgba(0,0,0,0.08)' : 'none',
                  transition: 'box-shadow 120ms, opacity 120ms',
                }}>
                <div style={{ fontSize: 10.5, color: '#8a8780', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 4 }}>{l.invNum}</div>
                <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.35 }}>{l.desc}</div>
                <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 4 }}>{l.client}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt$(l.invoice)}</span>
                  <span style={{ fontSize: 11, color: '#8a8780' }}>Labor {fmt$(lineLabor(l))}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Subcontractor columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, overflowY: 'auto', alignContent: 'start' }}>
          {state.subs.map((sub) => {
            const lines = bySub[sub.id] || [];
            const weekTotal = lines.reduce((a, l) => a + lineLabor(l), 0);
            const isOver = overSub === sub.id;
            return (
              <div key={sub.id}
                onDragOver={(e) => { e.preventDefault(); setOverSub(sub.id); }}
                onDragLeave={() => setOverSub((s) => s === sub.id ? null : s)}
                onDrop={() => onDrop(sub.id)}
                style={{
                  background: '#fff', borderRadius: 12,
                  border: isOver ? `1.5px solid ${sub.color}` : '1px solid #ecebe6',
                  boxShadow: isOver ? `0 0 0 4px ${sub.color}22` : 'none',
                  display: 'flex', flexDirection: 'column', minHeight: 180,
                  transition: 'box-shadow 120ms, border-color 120ms',
                }}>
                <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar sub={sub} size={30} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{sub.name}</div>
                    <div style={{ fontSize: 10.5, color: '#8a8780' }}>{sub.trade}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt$(weekTotal)}</div>
                    <div style={{ fontSize: 10, color: '#8a8780' }}>{lines.length} items</div>
                  </div>
                </div>
                <Divider />
                <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                  {lines.length === 0 ? (
                    <div style={{ padding: 18, textAlign: 'center', fontSize: 11, color: '#b8b5ae', border: '1px dashed #e4e1da', borderRadius: 8 }}>
                      Drop here to assign
                    </div>
                  ) : lines.map((l) => (
                    <div key={l.id} style={{
                      padding: '8px 10px', borderRadius: 7, background: '#fafaf8',
                      border: '1px solid #f4f2ec',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 3 }}>
                        <span style={{ fontSize: 10, color: '#8a8780', fontWeight: 500 }}>{l.invNum}</span>
                        <StatusPill status={l.status} size="sm" />
                      </div>
                      <div style={{ fontSize: 12, lineHeight: 1.35 }}>{l.desc}</div>
                      <div style={{ fontSize: 11, color: '#8a8780', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>Labor {fmt$(lineLabor(l))}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {toast}
    </div>
  );
}

// ─── Approvals queue ──────────────────────────────────────────────────────
function ApprovalsScreen({ state, setState }) {
  const [toast, showToast] = useToast();

  const allLines = state.invoices.flatMap((inv) => inv.lines.map((l) => ({ ...l, invNum: inv.number, client: inv.client, invId: inv.id })));
  const submitted = allLines.filter((l) => l.status === 'submitted');
  const inProgress = allLines.filter((l) => l.status === 'in_progress');
  const recentlyApproved = allLines.filter((l) => l.status === 'approved').slice(0, 5);

  const setLineStatus = (lineId, status) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => ({
        ...inv,
        lines: inv.lines.map((l) => l.id === lineId ? { ...l, status } : l),
      })),
    }));
  };

  const approve = (l) => { setLineStatus(l.id, 'approved'); showToast(`Approved · ${l.desc.slice(0, 30)}…`, 'success'); };
  const reject = (l) => { setLineStatus(l.id, 'in_progress'); showToast('Sent back to subcontractor'); };

  return (
    <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Pending approval */}
          <Card pad={0}>
            <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Pending your approval</div>
                <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 2 }}>{submitted.length} items · {fmt$(submitted.reduce((s, l) => s + lineLabor(l), 0))} in labor</div>
              </div>
              {submitted.length > 0 && (
                <Btn variant="success" size="sm" icon={<Icon.check />} onClick={() => {
                  submitted.forEach((l) => setLineStatus(l.id, 'approved'));
                  showToast(`Approved all ${submitted.length} items`, 'success');
                }}>Approve all</Btn>
              )}
            </div>
            <Divider />
            {submitted.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#a8a49c', fontSize: 13 }}>
                Nothing pending — you're all caught up
              </div>
            ) : submitted.map((l, i, arr) => {
              const sub = subById(l.sub, state.subs);
              return (
                <div key={l.id} style={{ padding: '14px 20px', borderBottom: i < arr.length - 1 ? '1px solid #f4f2ec' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <Avatar sub={sub} size={34} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 13.5, fontWeight: 600 }}>{sub?.name}</span>
                        <span style={{ fontSize: 10.5, color: '#8a8780', background: '#f4f2ec', padding: '1px 6px', borderRadius: 4 }}>{l.invNum}</span>
                        <span style={{ fontSize: 11, color: '#8a8780' }}>· {l.client}</span>
                      </div>
                      <div style={{ fontSize: 13, marginTop: 4 }}>{l.desc}</div>
                      {l.note && (
                        <div style={{ marginTop: 8, padding: '8px 10px', background: '#fafaf8', borderLeft: '2px solid #dcd9d2', borderRadius: '0 6px 6px 0', fontSize: 12, color: '#4a4740', fontStyle: 'italic' }}>
                          "{l.note}"
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt$(lineLabor(l))}</div>
                      <div style={{ fontSize: 11, color: '#8a8780', marginTop: 1 }}>labor</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, paddingLeft: 46 }}>
                    <Btn variant="success" size="sm" icon={<Icon.check />} onClick={() => approve(l)}>Approve</Btn>
                    <Btn variant="secondary" size="sm" onClick={() => reject(l)}>Send back</Btn>
                    <Btn variant="ghost" size="sm">View details</Btn>
                  </div>
                </div>
              );
            })}
          </Card>

          {/* In progress */}
          <Card pad={0}>
            <div style={{ padding: '16px 20px' }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>In progress</div>
              <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 2 }}>{inProgress.length} items being worked on</div>
            </div>
            <Divider />
            {inProgress.map((l, i, arr) => {
              const sub = subById(l.sub, state.subs);
              return (
                <div key={l.id} style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: i < arr.length - 1 ? '1px solid #f4f2ec' : 'none' }}>
                  <Avatar sub={sub} size={26} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500 }}>{l.desc}</div>
                    <div style={{ fontSize: 11, color: '#8a8780' }}>{sub?.name} · {l.invNum}</div>
                  </div>
                  <StatusPill status={l.status} size="sm" />
                </div>
              );
            })}
          </Card>
        </div>

        {/* Recent approvals */}
        <Card pad={0}>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Recently approved</div>
            <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 2 }}>Ready for this week's payroll</div>
          </div>
          <Divider />
          {recentlyApproved.map((l, i, arr) => {
            const sub = subById(l.sub, state.subs);
            return (
              <div key={l.id} style={{ padding: '12px 20px', borderBottom: i < arr.length - 1 ? '1px solid #f4f2ec' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar sub={sub} size={24} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.desc}</div>
                    <div style={{ fontSize: 11, color: '#8a8780' }}>{sub?.name}</div>
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{fmt$(lineLabor(l))}</div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
      {toast}
    </div>
  );
}

Object.assign(window, { AssignmentBoard, ApprovalsScreen });
