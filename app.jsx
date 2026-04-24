// app.jsx — Modernized shell with command bar header, slim sidebar, page transitions

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#c94a2a",
  "density": "regular",
  "role": "admin",
  "subIndex": 2,
  "unassignedBoost": 0
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [authed, setAuthed] = React.useState(true);
  const [role, setRole] = React.useState(t.role);
  const [page, setPage] = React.useState('dashboard');
  const [cmdkOpen, setCmdkOpen] = React.useState(false);

  React.useEffect(() => setRole(t.role), [t.role]);

  React.useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdkOpen((o) => !o); }
      if (e.key === 'Escape') setCmdkOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const buildState = React.useCallback(() => {
    let invoices = JSON.parse(JSON.stringify(INVOICES));
    if (t.unassignedBoost > 0) {
      const extra = [];
      for (let i = 0; i < t.unassignedBoost; i++) {
        extra.push({
          id: `lx${i}`, desc: ['Trim carpentry punch-list', 'Exterior paint touch-up', 'Final walk-through fixes', 'Site cleanup + debris haul', 'Landscape grading'][i % 5],
          invoice: [380, 540, 720, 290, 1100][i % 5], laborPct: 0.5, sub: null, status: 'unassigned', expenses: 0,
        });
      }
      invoices[invoices.length - 1].lines.push(...extra);
    }
    return { subs: SUBCONTRACTORS, invoices };
  }, [t.unassignedBoost]);

  const [state, setState] = React.useState(buildState);
  React.useEffect(() => { setState(buildState()); }, [buildState]);

  const handleLogin = (r) => { setAuthed(true); setRole(r); setTweak('role', r); setPage(r === 'admin' ? 'dashboard' : 'mobile'); };
  const logout = () => setAuthed(false);

  if (!authed) return (
    <>
      <LoginScreen onLogin={handleLogin} accent={t.accent} />
      <AppTweaks t={t} setTweak={setTweak} />
    </>
  );

  if (role === 'subcontractor') {
    const currentSubId = state.subs[t.subIndex]?.id || state.subs[0].id;
    return (
      <div style={{ width: '100%', height: '100%', background: 'radial-gradient(ellipse at 30% 20%, #3a342c 0%, #1a1814 70%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 56 }}>
        <div style={{ color: '#e8e4dc', maxWidth: 300 }}>
          <div style={{ fontSize: 10.5, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.5, fontWeight: 600 }}>Subcontractor app</div>
          <h2 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 42, fontWeight: 400, margin: '12px 0 0', letterSpacing: '-0.01em', lineHeight: 1.05 }}>
            Built for<br/>the job site.
          </h2>
          <p style={{ fontSize: 13.5, opacity: 0.7, lineHeight: 1.65, marginTop: 18 }}>
            Subcontractors see only their assigned work. One tap to start, one tap to submit. Pay status is always visible.
          </p>
          <div style={{ marginTop: 28 }}>
            <Btn variant="secondary" size="sm" onClick={() => { setRole('admin'); setTweak('role', 'admin'); setPage('dashboard'); }}>← Back to admin</Btn>
          </div>
        </div>
        <PhoneFrame>
          <SubcontractorMobile state={state} setState={setState} currentSubId={currentSubId} />
        </PhoneFrame>
        <AppTweaks t={t} setTweak={setTweak} subs={state.subs} />
      </div>
    );
  }

  const pages = {
    dashboard: <AdminDashboard state={state} goto={setPage} accent={t.accent} />,
    invoices: <InvoicesScreen state={state} setState={setState} goto={setPage} />,
    board: <AssignmentBoard state={state} setState={setState} />,
    approvals: <ApprovalsScreen state={state} setState={setState} />,
    payroll: <PayrollScreen state={state} setState={setState} />,
    earnings: <SubEarningsScreen state={state} />,
    expenses: <ExpensesScreen state={state} setState={setState} />,
    profit: <ProfitabilityScreen state={state} />,
  };

  const pageMeta = {
    dashboard: { title: 'Overview',       sub: 'Week of Apr 20 — Apr 26, 2026' },
    invoices:  { title: 'Invoices',       sub: `${state.invoices.length} invoices · ${state.invoices.reduce((s, i) => s + i.lines.length, 0)} line items` },
    board:     { title: 'Assignments',    sub: 'Drag to distribute work' },
    approvals: { title: 'Approvals',      sub: 'Review before payroll' },
    payroll:   { title: 'Payroll',        sub: 'Weekly run' },
    earnings:  { title: 'Subcontractors', sub: `${state.subs.length} active` },
    expenses:  { title: 'Expenses',       sub: 'Materials, travel, other' },
    profit:    { title: 'Profitability',  sub: 'Per invoice & line' },
  }[page];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', background: '#faf8f4', fontSize: t.density === 'compact' ? 13 : 14, color: '#1a1814' }}>
      <Sidebar page={page} setPage={setPage} accent={t.accent} onRoleSwitch={() => { setRole('subcontractor'); setTweak('role', 'subcontractor'); }} logout={logout} state={state} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar pageMeta={pageMeta} onCmdk={() => setCmdkOpen(true)} accent={t.accent} />
        <div key={page} style={{ flex: 1, overflowY: 'auto', position: 'relative', animation: 'page-in 280ms cubic-bezier(0.25, 1, 0.5, 1)' }}>
          {pages[page]}
        </div>
      </div>
      {cmdkOpen && <CommandBar onClose={() => setCmdkOpen(false)} setPage={setPage} />}
      <AppTweaks t={t} setTweak={setTweak} subs={state.subs} />
      <style>{`
        @keyframes page-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

function TopBar({ pageMeta, onCmdk, accent }) {
  const kbd = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 18, height: 18, padding: '0 5px', borderRadius: 4, background: '#ecebe6', color: '#6b6860', fontSize: 10.5, fontFamily: 'JetBrains Mono, ui-monospace, monospace', fontWeight: 500 };
  return (
    <div style={{ height: 58, borderBottom: '1px solid #ecebe6', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 20, background: 'rgba(250,248,244,0.85)', backdropFilter: 'blur(8px)', flexShrink: 0 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15.5, fontWeight: 600, letterSpacing: '-0.01em' }}>{pageMeta.title}</div>
        <div style={{ fontSize: 11.5, color: '#8a8780', marginTop: 1 }}>{pageMeta.sub}</div>
      </div>
      <button onClick={onCmdk} style={{
        display: 'flex', alignItems: 'center', gap: 10, height: 34, padding: '0 12px 0 12px',
        background: '#fff', border: '1px solid #ecebe6', borderRadius: 8, cursor: 'pointer',
        fontSize: 12.5, color: '#8a8780', fontFamily: 'inherit', minWidth: 280,
      }}>
        <Icon.search />
        <span style={{ flex: 1, textAlign: 'left' }}>Search invoices, subs, jobs…</span>
        <span style={{ display: 'flex', gap: 3 }}>
          <span style={kbd}>⌘</span><span style={kbd}>K</span>
        </span>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Btn variant="ghost" size="sm"><Icon.plus /></Btn>
        <div style={{ width: 1, height: 20, background: '#ecebe6', margin: '0 4px' }} />
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>JG</div>
      </div>
    </div>
  );
}

function CommandBar({ onClose, setPage }) {
  const items = [
    { group: 'Go to', entries: [
      { label: 'Overview',       action: () => setPage('dashboard'), icon: <Icon.dashboard /> },
      { label: 'Assignments',    action: () => setPage('board'),     icon: <Icon.board /> },
      { label: 'Approvals',      action: () => setPage('approvals'), icon: <Icon.checkCircle /> },
      { label: 'Payroll',        action: () => setPage('payroll'),   icon: <Icon.payroll /> },
      { label: 'Profitability',  action: () => setPage('profit'),    icon: <Icon.chart /> },
    ]},
    { group: 'Actions', entries: [
      { label: 'Import invoices from FreshBooks', action: () => setPage('invoices'), icon: <Icon.upload /> },
      { label: 'Run this week\'s payroll',         action: () => setPage('payroll'),  icon: <Icon.payroll /> },
      { label: 'Log an expense',                   action: () => setPage('expenses'), icon: <Icon.receipt /> },
    ]},
  ];
  const [q, setQ] = React.useState('');
  const filtered = items.map((g) => ({ ...g, entries: g.entries.filter((e) => e.label.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.entries.length);

  return (
    <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(26,24,20,0.4)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 120, zIndex: 100 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 520, background: '#fff', borderRadius: 14, boxShadow: '0 24px 80px rgba(0,0,0,0.24)', overflow: 'hidden', animation: 'cmdk-in 160ms ease-out' }}>
        <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid #ecebe6' }}>
          <Icon.search style={{ color: '#8a8780' }} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a command or search…"
            style={{ flex: 1, border: 'none', fontSize: 15, fontFamily: 'inherit', outline: 'none', color: '#1a1814' }} />
          <span style={{ fontSize: 10, color: '#8a8780', padding: '2px 6px', border: '1px solid #ecebe6', borderRadius: 4, fontFamily: 'JetBrains Mono, monospace' }}>ESC</span>
        </div>
        <div style={{ maxHeight: 360, overflowY: 'auto', padding: 6 }}>
          {filtered.map((g) => (
            <div key={g.group}>
              <div style={{ fontSize: 10, color: '#8a8780', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '10px 12px 4px' }}>{g.group}</div>
              {g.entries.map((e) => (
                <button key={e.label} onClick={() => { e.action(); onClose(); }} style={{
                  width: '100%', padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 10,
                  background: 'transparent', border: 'none', borderRadius: 7, cursor: 'pointer',
                  fontSize: 13, fontFamily: 'inherit', color: '#1a1814', textAlign: 'left',
                }}
                onMouseEnter={(el) => el.currentTarget.style.background = '#faf8f4'}
                onMouseLeave={(el) => el.currentTarget.style.background = 'transparent'}>
                  <span style={{ color: '#8a8780' }}>{e.icon}</span>
                  {e.label}
                </button>
              ))}
            </div>
          ))}
          {filtered.length === 0 && <div style={{ padding: 30, textAlign: 'center', color: '#a8a49c', fontSize: 13 }}>No results</div>}
        </div>
        <style>{`@keyframes cmdk-in { from { opacity: 0; transform: translateY(-8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }`}</style>
      </div>
    </div>
  );
}

function Sidebar({ page, setPage, accent, onRoleSwitch, logout, state }) {
  const awaitingApproval = state.invoices.flatMap((i) => i.lines).filter((l) => l.status === 'submitted').length;
  const unassigned = state.invoices.flatMap((i) => i.lines).filter((l) => l.status === 'unassigned').length;

  const items = [
    { id: 'dashboard', label: 'Overview',       icon: <Icon.dashboard /> },
    { id: 'invoices',  label: 'Invoices',       icon: <Icon.invoice /> },
    { id: 'board',     label: 'Assignments',    icon: <Icon.board />,        badge: unassigned || null },
    { id: 'approvals', label: 'Approvals',      icon: <Icon.checkCircle />,  badge: awaitingApproval || null, badgeColor: '#8a5a1a' },
    { id: 'payroll',   label: 'Payroll',        icon: <Icon.payroll /> },
    { id: 'earnings',  label: 'Subcontractors', icon: <Icon.user /> },
    { id: 'expenses',  label: 'Expenses',       icon: <Icon.receipt /> },
    { id: 'profit',    label: 'Profitability',  icon: <Icon.chart /> },
  ];

  return (
    <div style={{
      width: 212, background: '#f4f2ec', borderRight: '1px solid #ecebe6',
      display: 'flex', flexDirection: 'column', padding: '16px 10px', flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '4px 8px 18px' }}>
        <LogoMark accent={accent} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.005em' }}>Galliano Works</div>
          <div style={{ fontSize: 10.5, color: '#8a8780', marginTop: 1 }}>Admin · Austin, TX</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {items.map((it) => {
          const active = page === it.id;
          return (
            <button key={it.id} onClick={() => setPage(it.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px',
              borderRadius: 7, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              background: active ? '#fff' : 'transparent',
              color: active ? '#1a1814' : '#6b6860',
              fontSize: 12.5, fontWeight: active ? 600 : 500, textAlign: 'left',
              boxShadow: active ? '0 1px 2px rgba(0,0,0,0.04)' : 'none',
              transition: 'background 120ms, color 120ms',
              position: 'relative',
            }}
              onMouseEnter={(e) => !active && (e.currentTarget.style.background = 'rgba(0,0,0,0.03)')}
              onMouseLeave={(e) => !active && (e.currentTarget.style.background = 'transparent')}>
              <span style={{ color: active ? accent : '#9a968e' }}>{it.icon}</span>
              <span style={{ flex: 1 }}>{it.label}</span>
              {it.badge ? (
                <span style={{
                  fontSize: 10.5, fontWeight: 600, padding: '1px 6px', borderRadius: 999,
                  background: it.badgeColor ? `${it.badgeColor}18` : '#ecebe6',
                  color: it.badgeColor || '#6b6860',
                  fontVariantNumeric: 'tabular-nums',
                }}>{it.badge}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1 }} />

      <button onClick={onRoleSwitch} style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: 10, cursor: 'pointer',
        border: '1px dashed #dcd9d2', borderRadius: 8, background: 'transparent', fontFamily: 'inherit',
        color: '#6b6860', fontSize: 11.5, marginBottom: 8, textAlign: 'left',
      }}>
        <div style={{ width: 24, height: 24, borderRadius: 6, background: '#1a1814', color: '#fafaf8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>◱</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: '#4a4740' }}>Preview mobile</div>
          <div style={{ fontSize: 10.5 }}>See the sub's view</div>
        </div>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: 8, borderRadius: 8, background: '#fff', border: '1px solid #ecebe6' }}>
        <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#1a1814', color: '#fafaf8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10.5, fontWeight: 600 }}>JG</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600 }}>Jolene Galliano</div>
          <div style={{ fontSize: 10, color: '#8a8780' }}>Owner</div>
        </div>
        <button onClick={logout} style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer', color: '#8a8780' }}><Icon.logout /></button>
      </div>
    </div>
  );
}

function PhoneFrame({ children }) {
  return (
    <div style={{
      width: 360, height: 720, background: '#1a1814',
      borderRadius: 44, padding: 10, boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08) inset',
      position: 'relative',
    }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 36, overflow: 'hidden', background: '#faf8f4', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)', width: 110, height: 30, background: '#000', borderRadius: 18, zIndex: 10 }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: 13, fontWeight: 600, color: '#fafaf8', zIndex: 11 }}>
          <span>9:41</span>
          <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            <svg width="16" height="10" viewBox="0 0 16 10" fill="currentColor"><path d="M1 7h2v2H1zM5 5h2v4H5zM9 3h2v6H9zM13 1h2v8h-2z"/></svg>
            <svg width="22" height="10" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1"><rect x="1" y="1" width="18" height="8" rx="2"/><rect x="3" y="3" width="13" height="4" rx="1" fill="currentColor"/></svg>
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

function AppTweaks({ t, setTweak, subs = SUBCONTRACTORS }) {
  return (
    <TweaksPanel>
      <TweakSection label="Workspace" />
      <TweakRadio label="Role" value={t.role}
        options={[{ value: 'admin', label: 'Admin' }, { value: 'subcontractor', label: 'Sub' }]}
        onChange={(v) => setTweak('role', v)} />
      <TweakSelect label="Active subcontractor" value={String(t.subIndex)}
        options={subs.map((s, i) => ({ value: String(i), label: `${s.name} · ${s.trade}` }))}
        onChange={(v) => setTweak('subIndex', Number(v))} />

      <TweakSection label="Appearance" />
      <TweakColor label="Accent" value={t.accent} onChange={(v) => setTweak('accent', v)} />
      <TweakRadio label="Density" value={t.density}
        options={['compact', 'regular']}
        onChange={(v) => setTweak('density', v)} />

      <TweakSection label="Sample data" />
      <TweakSlider label="Extra unassigned items" value={t.unassignedBoost} min={0} max={12} step={1}
        onChange={(v) => setTweak('unassignedBoost', v)} />
    </TweaksPanel>
  );
}

function Shell() {
  return (
    <ChromeWindow
      tabs={[{ title: 'Galliano Works' }, { title: 'FreshBooks' }, { title: 'Gmail' }]}
      activeIndex={0}
      url="app.galliano.co/dashboard"
      width={1360}
      height={860}>
      <div style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}>
        <App />
      </div>
    </ChromeWindow>
  );
}

const root = ReactDOM.createRoot(document.getElementById('shell-root'));
root.render(<Shell />);
