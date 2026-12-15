import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { productById } from '../data/products';
import { lineKey } from '../lib/utils';

const StoreContext = createContext(null);

function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota / private mode */ }
  }, [key, value]);
  return [value, setValue];
}

export function StoreProvider({ children }) {
  // cart lines: { key, id, option, qty }
  const [lines, setLines] = usePersistentState('yk-cart', []);
  const [favorites, setFavorites] = usePersistentState('yk-favs', []);
  const [orders, setOrders] = usePersistentState('yk-orders', []);
  const [panel, setPanel] = useState(null); // 'menu' | 'cart' | 'search' | null
  // the pause button in the announcement bar stops the rotating messages and the hero snow
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const items = useMemo(() => lines
    .map((l) => {
      const product = productById(l.id);
      if (!product) return null;
      const opt = product.options?.find((o) => o.label === l.option);
      const unit = opt?.price ?? product.price;
      return { ...l, product, unit, total: unit * l.qty };
    })
    .filter(Boolean), [lines]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.total, 0);

  const add = useCallback((id, option, qty = 1, { open = true } = {}) => {
    const key = lineKey(id, option);
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
      return [...prev, { key, id, option, qty }];
    });
    if (open) setPanel('cart');
  }, [setLines]);

  const setQty = useCallback((key, qty) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key)
      : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l))));
  }, [setLines]);

  const remove = useCallback((key) => setLines((prev) => prev.filter((l) => l.key !== key)), [setLines]);
  const clear = useCallback(() => setLines([]), [setLines]);

  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  }, [setFavorites]);

  const saveOrder = useCallback((order) => setOrders((prev) => [order, ...prev].slice(0, 30)), [setOrders]);

  // lock page scroll while a drawer is open
  useEffect(() => {
    const open = panel !== null;
    document.documentElement.classList.toggle('is-locked', open);
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setPanel(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel]);

  const value = {
    items, count, subtotal, add, setQty, remove, clear,
    favorites, toggleFavorite, isFavorite: (id) => favorites.includes(id),
    orders, saveOrder,
    panel, openPanel: setPanel, closePanel: () => setPanel(null),
    paused, setPaused,
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
