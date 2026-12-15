import { useEffect, useRef } from 'react';

/** Side sheet with backdrop. Keeps focus inside while open and hands it back on close. */
export default function Drawer({ open, side = 'right', onClose, label, className = '', children }) {
  const panelRef = useRef(null);
  const returnTo = useRef(null);

  useEffect(() => {
    if (open) {
      returnTo.current = document.activeElement;
      const t = setTimeout(() => panelRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
    if (returnTo.current instanceof HTMLElement) returnTo.current.focus({ preventScroll: true });
    return undefined;
  }, [open]);

  const onKeyDown = (e) => {
    if (e.key !== 'Tab' || !panelRef.current) return;
    const nodes = [...panelRef.current.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
    )].filter((n) => n.offsetParent !== null && !n.closest('[inert]'));
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <div className={`drawer drawer--${side} ${className}`} data-open={open} inert={!open} aria-hidden={!open}>
      <div className="drawer__backdrop" onClick={onClose} />
      <aside
        ref={panelRef}
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        {children}
      </aside>
    </div>
  );
}
