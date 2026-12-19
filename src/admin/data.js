import { useEffect, useMemo, useState } from 'react';
import {
  addDoc, arrayUnion, collection, deleteDoc, deleteField, doc, FieldPath, getDoc, onSnapshot, runTransaction,
  serverTimestamp, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore';
import { adminDb as db } from './fb.js';
import { primeMedia } from './media.jsx';
import { compressImage } from './image.js';

const PUB = () => doc(db, 'pub', 'catalog');

// ---------- Lecture en direct ----------
export function useCollection(path) {
  const [state, setState] = useState({ items: [], loading: true, error: null });
  useEffect(() => onSnapshot(collection(db, path),
    (snap) => setState({ items: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false, error: null }),
    (error) => setState((s) => ({ ...s, loading: false, error }))), [path]);
  return state;
}

export function useDocument(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  useEffect(() => onSnapshot(doc(db, path), (snap) => {
    // réponse vide venant du cache juste après l'ouverture : on attend celle du serveur
    if (!snap.exists() && snap.metadata.fromCache) return;
    setState({ data: snap.exists() ? snap.data() : null, loading: false, error: null });
  }, (error) => setState((s) => ({ ...s, loading: false, error }))), [path]);
  return state;
}

export const millis = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'string' ? Date.parse(t) : typeof t === 'number' ? t : 0);
export const fmtDA = (n) => `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Number(n) || 0).replace(/[  ]/g, ' ')} DA`;
export const slugify = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
export const brandSlug = (name) => String(name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// ---------- Catalogue (un seul document lu par le site : pub/catalog) ----------
/** Résumé publié pour le site : tout ce que la boutique affiche (petit catalogue, une seule lecture). */
export function summaryOf(p) {
  const variants = (p.variants || []).filter((v) => v.label);
  return JSON.stringify({
    n: p.name, p: Number(p.price) || 0, o: Number(p.oldPrice) || undefined, c: p.categories || [],
    t: p.type || undefined, l: p.line || undefined, col: p.color || undefined, on: p.optionName || undefined,
    v: variants.length ? variants.map((v) => [v.label, Number(v.price) || 0, v.stock === null || v.stock === undefined || v.stock === '' ? null : Number(v.stock)]) : undefined,
    i: p.images || [], st: variants.length ? null : (p.stock === null || p.stock === undefined || p.stock === '' ? null : Number(p.stock)),
    d: p.description || undefined, cp: p.composition || undefined, ca: p.care || undefined,
    nw: p.isNew ? 1 : undefined, bs: p.best ? 1 : undefined, r: Number(p.rank) || 0, a: p.active === false ? 0 : undefined,
  });
}

/** Lecture d'un résumé publié (partagée avec la boutique) */
export function parseSummary(id, raw) {
  const x = JSON.parse(raw);
  return {
    id, name: x.n, price: x.p, oldPrice: x.o || null, categories: x.c || [], type: x.t || '', line: x.l || '', color: x.col || '',
    optionName: x.on || '', variants: (x.v || []).map(([label, price, stock]) => ({ label, price, stock })), stock: x.st ?? null,
    images: x.i || [], description: x.d || '', composition: x.cp || '', care: x.ca || '',
    isNew: Boolean(x.nw), best: Boolean(x.bs), rank: x.r || 0, active: x.a !== 0,
  };
}

/** Catalogue de l'admin, en direct */
export function useCatalog() {
  const { data, loading, error } = useDocument('pub/catalog');
  const items = useMemo(() => {
    if (!data?.items) return [];
    const out = [];
    for (const [id, raw] of Object.entries(data.items)) {
      try { out.push(parseSummary(id, raw)); } catch { /* fiche illisible */ }
    }
    return out.sort((a, b) => a.rank - b.rank);
  }, [data]);
  return { products: items, loading, error, imported: Boolean(data?.items) };
}

/** Stock total d'un produit ; null = non suivi (toujours en vente) */
export function stockOf(p) {
  if (p.variants?.length) {
    const tracked = p.variants.filter((v) => v.stock !== null && v.stock !== undefined);
    return tracked.length ? tracked.reduce((n, v) => n + (Number(v.stock) || 0), 0) : null;
  }
  return p.stock ?? null;
}

// ---------- Photos ----------
/** Compresse et enregistre une photo ; renvoie l'identifiant « m:<id> » utilisé dans les produits. */
// Petite version (600 px, ~50 Ko) lue par les vignettes du site : media/<id>_s
const SMALL = 600;
const saveSmall = async (docId, source, square, uid) => {
  const s = await compressImage(source, { square, max: SMALL });
  await setDoc(doc(db, 'media', `${docId}_s`), { data: s.data, w: s.w, h: s.h, by: uid || null, createdAt: serverTimestamp() });
};

export async function uploadPhoto(file, uid, opts) {
  const { data, w, h } = await compressImage(file, opts);
  const ref = await addDoc(collection(db, 'media'), { data, w, h, by: uid || null, createdAt: serverTimestamp() });
  await saveSmall(ref.id, file, opts?.square !== false, uid).catch(() => {});
  const id = `m:${ref.id}`;
  primeMedia(id, data);
  return id;
}

/** Crée la petite version des photos qui n'en ont pas encore (photos envoyées avant cette option). */
let backfilled = false;
export async function backfillSmallPhotos(products, uid) {
  if (backfilled) return;
  backfilled = true;
  const ids = [...new Set(products.flatMap((p) => p.images || []).filter((x) => x?.startsWith('m:')).map((x) => x.slice(2)))];
  for (const id of ids) {
    try {
      if ((await getDoc(doc(db, 'media', `${id}_s`))).exists()) continue;
      const full = await getDoc(doc(db, 'media', id));
      if (!full.exists()) continue;
      const blob = await (await fetch(full.data().data)).blob();
      await saveSmall(id, blob, true, uid);
    } catch { /* on réessaiera à la prochaine ouverture */ }
  }
}

export async function deletePhotos(ids) {
  await Promise.all((ids || []).filter((id) => id?.startsWith('m:')).flatMap((id) => [id.slice(2), `${id.slice(2)}_s`])
    .map((x) => deleteDoc(doc(db, 'media', x)).catch(() => {})));
}

// ---------- Produits ----------
export const getProduct = (id) => getDoc(doc(db, 'products', id)).then((s) => (s.exists() ? { id, ...s.data() } : null));

export async function saveProduct(id, data, user, isNew) {
  const b = writeBatch(db);
  const full = { ...data, updatedAt: serverTimestamp(), updatedBy: user?.name || user?.email || null };
  if (isNew) full.createdAt = serverTimestamp();
  b.set(doc(db, 'products', id), full, { merge: true });
  b.set(PUB(), { items: { [id]: summaryOf(data) }, updatedAt: serverTimestamp() }, { merge: true });
  await b.commit();
}

export async function deleteProduct(id, images) {
  const b = writeBatch(db);
  b.delete(doc(db, 'products', id));
  b.update(PUB(), new FieldPath('items', id), deleteField());
  await b.commit();
  await deletePhotos(images);
}

/** Modifie une fiche (transaction) et republie son résumé. */
async function mutateProduct(id, change) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'products', id);
    const s = await tx.get(ref);
    if (!s.exists()) throw new Error('missing');
    const p = change({ ...s.data() });
    tx.set(ref, { ...p, updatedAt: serverTimestamp() });
    tx.set(PUB(), { items: { [id]: summaryOf(p) } }, { merge: true });
  });
}

/** idx = numéro de l'option, ou null pour un produit sans option. qty null = stock non suivi */
export const setStock = (id, idx, qty) => mutateProduct(id, (p) => {
  const value = qty === null || qty === '' ? null : Math.max(0, Math.round(Number(qty) || 0));
  if (idx === null || idx === undefined) return { ...p, stock: value };
  const variants = [...(p.variants || [])];
  if (variants[idx]) variants[idx] = { ...variants[idx], stock: value };
  return { ...p, variants };
});

export const setActive = (id, active) => mutateProduct(id, (p) => ({ ...p, active }));

// ---------- Commandes ----------
export const STATUSES = [
  { id: 'nouvelle', label: 'Nouvelle', hint: 'À appeler pour confirmer' },
  { id: 'confirmée', label: 'Confirmée', hint: 'Cliente jointe, à préparer' },
  { id: 'expédiée', label: 'Expédiée', hint: 'Chez le livreur' },
  { id: 'livrée', label: 'Livrée', hint: 'Payée à la livraison' },
  { id: 'retournée', label: 'Retournée', hint: 'Refusée ou revenue' },
  { id: 'annulée', label: 'Annulée', hint: 'Annulée avant envoi' },
];
export const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label || id;
const HOLDS_STOCK = new Set(['confirmée', 'expédiée', 'livrée']);

/** Change le statut ; à la confirmation le stock est retiré, à l'annulation ou au retour il est remis. */
export async function setOrderStatus(orderId, status, user) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'orders', orderId);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error('missing');
    const o = snap.data();
    const take = HOLDS_STOCK.has(status) && !o.stockApplied;
    const give = !HOLDS_STOCK.has(status) && o.stockApplied;
    const items = Array.isArray(o.items) ? o.items : [];
    const prods = new Map();
    if (take || give) {
      for (const id of [...new Set(items.map((i) => i.productId).filter(Boolean))]) {
        const ps = await tx.get(doc(db, 'products', id));
        if (ps.exists()) prods.set(id, { ...ps.data() });
      }
      const sign = take ? -1 : 1;
      const touched = new Set();
      for (const it of items) {
        const p = prods.get(it.productId);
        if (!p) continue;
        const q = Number(it.qty) || 0;
        if (it.optionIndex !== null && it.optionIndex !== undefined && p.variants?.[it.optionIndex]) {
          const v = p.variants[it.optionIndex];
          if (v.stock === null || v.stock === undefined) continue;
          p.variants = p.variants.map((x, k) => (k === it.optionIndex ? { ...x, stock: Math.max(0, (Number(x.stock) || 0) + sign * q) } : x));
        } else {
          if (p.stock === null || p.stock === undefined) continue;
          p.stock = Math.max(0, (Number(p.stock) || 0) + sign * q);
        }
        touched.add(it.productId);
      }
      for (const id of touched) {
        const p = prods.get(id);
        tx.update(doc(db, 'products', id), { stock: p.stock ?? null, variants: p.variants || [], updatedAt: serverTimestamp() });
        tx.set(PUB(), { items: { [id]: summaryOf(p) } }, { merge: true });
      }
    }
    tx.update(ref, {
      status,
      stockApplied: take ? true : give ? false : Boolean(o.stockApplied),
      updatedAt: serverTimestamp(),
      history: arrayUnion({ status, at: new Date().toISOString(), by: user?.name || user?.email || 'admin' }),
    });
  });
}

/** Note sur chaque commande qu’elle est partie dans un fichier d’importation Yalidine. */
/** Note sur chaque commande son envoi à Yalidine (suivi yal-… si créé par l’API, sinon fichier d’import). */
export async function markYalidine(list, user) {
  const batch = writeBatch(db);
  const by = user?.name || user?.email || 'admin';
  for (const { id, deskId, open, tracking, label } of list) {
    batch.update(doc(db, 'orders', id), { yalidine: { at: serverTimestamp(), by, deskId: deskId || null, open, tracking: tracking || null, label: label || null }, updatedAt: serverTimestamp() });
  }
  await batch.commit();
}
/** Le colis a été supprimé chez Yalidine : la commande n’y est plus. */
export const clearYalidine = (orderId) => updateDoc(doc(db, 'orders', orderId), { yalidine: deleteField(), updatedAt: serverTimestamp() });
export const setOrderNote = (orderId, adminNote) => updateDoc(doc(db, 'orders', orderId), { adminNote, updatedAt: serverTimestamp() });
export const deleteOrder = (orderId) => deleteDoc(doc(db, 'orders', orderId));

// ---------- Réglages : catégories, marques, livraison ----------
export const saveCategories = (tree) => setDoc(doc(db, 'settings', 'categories'), { tree, updatedAt: serverTimestamp() });
export const saveShipping = (rates) => setDoc(doc(db, 'settings', 'shipping'), { rates, updatedAt: serverTimestamp() });

/** Liste à plat des catégories, avec leur chemin (« Soins visage › Sérums ») */
export function flattenTree(tree) {
  const out = [];
  const walk = (list, path, depth, parent) => (list || []).forEach((c) => {
    const p = [...path, c.label];
    out.push({ slug: c.slug, label: c.label, intro: c.intro || '', path: p.join(' › '), depth, parent, hasChildren: Boolean(c.children?.length) });
    walk(c.children, p, depth + 1, parent || c.slug);
  });
  walk(tree, [], 0, null);
  return out;
}

// ---------- Données de départ (premier lancement) ----------
export async function defaultSettings() {
  const [{ ALL_CATEGORIES }, { WILAYAS }, { SHIPPING_ZONES }] = await Promise.all([
    import('../data/products.js'), import('../data/wilayas.js'), import('../config.js'),
  ]);
  const tree = ALL_CATEGORIES.filter((c) => c.slug !== 'promos').map((c) => ({
    slug: c.slug, label: c.name, intro: c.intro || '', ...(c.photo ? { img: c.photo } : {}),
    ...(c.types?.length ? { children: c.types.map((t) => ({ slug: slugify(`${c.slug}-${t}`), label: t })) } : {}),
  }));
  const rates = {};
  WILAYAS.forEach(({ code, zone }) => { const z = SHIPPING_ZONES[zone]; rates[code] = { domicile: z.home, bureau: z.desk, delay: z.delay }; });
  return { tree, rates };
}

export async function seedSettings() {
  const { tree, rates } = await defaultSettings();
  const b = writeBatch(db);
  b.set(doc(db, 'settings', 'categories'), { tree, updatedAt: serverTimestamp() });
  b.set(doc(db, 'settings', 'shipping'), { rates, updatedAt: serverTimestamp() });
  await b.commit();
}

/** Copie le catalogue actuel du site (produits, tailles, photos, descriptions) dans Firebase. */
export async function importCatalog(onProgress) {
  const { PRODUCTS } = await import('../data/products.js');
  const list = PRODUCTS.map((p, i) => ({
    id: p.id, name: p.name, categories: [p.category, ...(p.collections || [])], type: p.type || '', line: p.line || '',
    color: p.color || '', optionName: p.optionName || 'Taille', price: p.price, oldPrice: p.oldPrice || null,
    variants: (p.options || []).map((o) => ({ label: o.label, price: o.price ?? p.price, stock: o.soldOut ? 0 : null })),
    stock: null, images: p.images || [p.photo], description: p.description || '', composition: p.composition || '', care: p.care || '',
    active: true, isNew: Boolean(p.isNew), best: p.badge === 'Best-seller', rank: i,
  }));
  const total = list.length;
  const items = {};
  for (let i = 0; i < list.length; i += 150) {
    const b = writeBatch(db);
    for (const p of list.slice(i, i + 150)) {
      const { id, ...data } = p;
      b.set(doc(db, 'products', id), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      items[id] = summaryOf(data);
    }
    await b.commit();
    onProgress?.({ step: 'write', done: Math.min(total, i + 150), total });
  }
  await setDoc(PUB(), { items, updatedAt: serverTimestamp() });
  return total;
}
