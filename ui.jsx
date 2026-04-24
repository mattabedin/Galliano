// ui.jsx — shared UI primitives, icons, and status pills for Galliano

// Inline SVG icons — minimal line style, 1.5px stroke
const Icon = {
  dashboard: (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>,
  invoice:   (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 2h9l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>,
  board:     (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="14" rx="1.5"/></svg>,
  check:     (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M4 12.5 9 17.5l11-11"/></svg>,
  checkCircle: (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.5 2.5L16 9"/></svg>,
  payroll:   (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/></svg>,
  chart:     (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>,
  user:      (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>,
  money:     (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 3v18M16 7a4 4 0 0 0-4-2c-2 0-4 1-4 3s2 2.5 4 3 4 1 4 3-2 3-4 3a4 4 0 0 1-4-2"/></svg>,
  plus:      (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...p}><path d="M12 5v14M5 12h14"/></svg>,
  search:    (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>,
  filter:    (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 5h18l-7 9v6l-4-2v-4L3 5Z"/></svg>,
  upload:    (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 4v12M6 10l6-6 6 6"/><path d="M4 20h16"/></svg>,
  download:  (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 4v12M6 14l6 6 6-6"/><path d="M4 20h16"/></svg>,
  chevron:   (p) => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m6 9 6 6 6-6"/></svg>,
  chevronR:  (p) => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m9 6 6 6-6 6"/></svg>,
  x:         (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...p}><path d="M6 6l12 12M6 18L18 6"/></svg>,
  dots:      (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" {...p}><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>,
  logout:    (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M15 12H5"/></svg>,
  clock:     (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
  tools:     (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M14.5 6.5a3.5 3.5 0 1 0 3 5l3.5 3.5-3 3-3.5-3.5a3.5 3.5 0 0 1-5-3"/><path d="M7 17l-3 3"/></svg>,
  pdf:       (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 2h9l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"/><path d="M14 2v6h6"/><path d="M8 14h1.5a1 1 0 1 1 0 2H8v-2ZM8 14v4M13 18v-4h1.5a2 2 0 0 1 0 4H13ZM18 14h-2v4M18 16h-1.5"/></svg>,
  receipt:   (p) => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>,
  arrowUp:   (p) => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m5 12 7-7 7 7"/><path d="M12 5v14"/></svg>,
};

// Avatar chip with sub's color + initials
function Avatar({ sub, size = 24 }) {
  if (!sub) return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: '#e8e6e1', color: '#9a968e', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 600,
      border: '1px dashed #c8c5be',
    }}>?</div>
  );
  return (
    <div title={sub.name} style={{
      width: size, height: size, borderRadius: '50%',
      background: sub.color, color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 600, letterSpacing: '0.01em',
      flexShrink: 0,
    }}>{sub.initials}</div>
  );
}

function StatusPill({ status, size = 'md' }) {
  const meta = STATUS_META[status] || STATUS_META.unassigned;
  const s = size === 'sm';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: s ? '2px 7px' : '3px 9px',
      borderRadius: 999, background: meta.bg, color: meta.fg,
      fontSize: s ? 10.5 : 11.5, fontWeight: 500, letterSpacing: '0.01em',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: meta.dot }} />
      {meta.label}
    </span>
  );
}

function Btn({ variant = 'primary', size = 'md', icon, children, onClick, disabled, style, ...rest }) {
  const sizes = {
    sm: { h: 26, px: 10, fs: 12 },
    md: { h: 32, px: 12, fs: 13 },
    lg: { h: 40, px: 16, fs: 14 },
  }[size];
  const variants = {
    primary:   { bg: '#1a1814', fg: '#fafaf8', border: '1px solid #1a1814', hover: '#2a2620' },
    secondary: { bg: '#fff',     fg: '#1a1814', border: '1px solid #dcd9d2', hover: '#f6f4ef' },
    ghost:     { bg: 'transparent', fg: '#4a4740', border: '1px solid transparent', hover: '#f0ede6' },
    success:   { bg: '#2f6848', fg: '#fff',    border: '1px solid #2f6848', hover: '#24563a' },
    danger:    { bg: '#fff',    fg: '#a8442f', border: '1px solid #e7c9c0', hover: '#fbeee9' },
  }[variant];
  const [h, setH] = React.useState(false);
  return (
    <button onClick={onClick} disabled={disabled} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        height: sizes.h, padding: `0 ${sizes.px}px`, fontSize: sizes.fs,
        fontWeight: 500, letterSpacing: '0.002em',
        borderRadius: 8, border: variants.border,
        background: disabled ? '#ededea' : (h ? variants.hover : variants.bg),
        color: disabled ? '#a8a49c' : variants.fg,
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap',
        transition: 'background 120ms, color 120ms', fontFamily: 'inherit',
        ...style,
      }} {...rest}>
      {icon}{children}
    </button>
  );
}

function Card({ children, style, pad = 20 }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #ecebe6', borderRadius: 12,
      padding: pad, ...style,
    }}>{children}</div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: '#ecebe6', margin: '0' }} />;
}

// Toast / notification inline
function useToast() {
  const [toast, setToast] = React.useState(null);
  const show = React.useCallback((msg, kind = 'info') => {
    setToast({ msg, kind, id: Date.now() });
    setTimeout(() => setToast((t) => (t && t.msg === msg ? null : t)), 2600);
  }, []);
  const node = toast ? (
    <div style={{
      position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
      background: '#1a1814', color: '#fafaf8', padding: '10px 16px',
      borderRadius: 10, fontSize: 13, fontWeight: 500,
      boxShadow: '0 12px 40px rgba(0,0,0,0.25)', zIndex: 80,
      display: 'flex', alignItems: 'center', gap: 8,
      animation: 'toast-in 200ms ease-out',
    }}>
      {toast.kind === 'success' && <Icon.check style={{ color: '#7fd19f' }} />}
      {toast.msg}
    </div>
  ) : null;
  return [node, show];
}

function Progress({ value, max = 100, color = '#2f6848', height = 4 }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div style={{ height, background: '#ecebe6', borderRadius: 999, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: color, transition: 'width 300ms' }} />
    </div>
  );
}

Object.assign(window, { Icon, Avatar, StatusPill, Btn, Card, Divider, useToast, Progress });
