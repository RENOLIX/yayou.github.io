import { useMemo } from 'react';
import { flattenTree, stockOf, useCatalog, useDocument } from './data.js';

/** Catalogue + catégories, lus en direct (2 documents seulement). */
export function useAdminCatalog() {
  const { products, loading, error, imported } = useCatalog();
  const cats = useDocument('settings/categories');
  const tree = useMemo(() => cats.data?.tree || [], [cats.data]);
  const flat = useMemo(() => flattenTree(tree), [tree]);
  return {
    products, tree, flat, imported,
    loading: loading || cats.loading, error,
    catName: (slug) => flat.find((c) => c.slug === slug)?.path || 'Sans catégorie',
  };
}

export function stockState(p) {
  const total = stockOf(p);
  if (total === null) return null;
  if (p.variants?.length) {
    const tracked = p.variants.filter((v) => v.stock !== null && v.stock !== undefined);
    if (tracked.length && tracked.every((v) => Number(v.stock) === 0) && tracked.length === p.variants.length) return { label: 'Rupture', tone: 'brick' };
    if (tracked.some((v) => Number(v.stock) <= 2)) return { label: 'Stock bas', tone: 'amber' };
    return null;
  }
  if (total === 0) return { label: 'Rupture', tone: 'brick' };
  if (total <= 2) return { label: 'Stock bas', tone: 'amber' };
  return null;
}
