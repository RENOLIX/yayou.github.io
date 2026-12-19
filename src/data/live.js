/* Catalogue en direct : ce que l'équipe publie depuis le panel (/admin/) remplace le catalogue
   de départ de products.js. Dernière version gardée dans le navigateur pour un affichage immédiat. */
import { useSyncExternalStore } from 'react';
import { firebaseConfig, firebaseReady } from '../firebase-config.js';
import { applyCatalog, PRODUCTS } from './products.js';

const KEY = 'yk-live-v1';
export const RATES = {}; // tarifs de livraison par wilaya, réglés dans le panel

let version = 0;
const subs = new Set();
const bump = () => { version += 1; subs.forEach((f) => f()); };
/** À appeler dans la racine de l'app : re-rend le site quand le catalogue ou une photo arrive. */
export const useLive = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => version);

function apply(data) {
  if (!data) return;
  applyCatalog(data);
  Object.keys(RATES).forEach((k) => delete RATES[k]);
  Object.assign(RATES, data.rates || {});
}

try { apply(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { /* cache illisible */ }

let started = false;
export function startLive() {
  if (started || !firebaseReady) return;
  started = true;
  prefetchMedia(PRODUCTS.map((p) => p.photo));
  import('../cloud.js').then(({ fetchAll }) => fetchAll()).then((d) => {
    let prev = {};
    try { prev = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* rien */ }
    // undefined = lecture impossible : on garde la valeur précédente
    const next = {
      items: d.items === undefined ? prev.items : d.items,
      tree: d.tree === undefined ? prev.tree : d.tree,
      rates: d.rates === undefined ? prev.rates : d.rates,
    };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* stockage plein */ }
    apply(next);
    prefetchMedia(PRODUCTS.map((p) => p.photo));
    bump();
  }).catch(() => {});
}

// ---------- Photos envoyées depuis le panel (« m:<id> », gardées dans Firestore) ----------
// Lecture directe (sans attendre le SDK), petite version pour les vignettes (media/<id>_s),
// et copie dans le cache du navigateur : à la visite suivante, la photo s'affiche aussitôt.
const media = new Map(); // clé → data URL, ou null si introuvable
const pending = new Set();
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const CACHE = 'yk-media-v1';
const mediaUrl = (docId) => `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/media/${docId}?key=${firebaseConfig.apiKey}`;

async function fetchMedia(docId) {
  const url = mediaUrl(docId);
  let cache = null;
  try {
    cache = await caches.open(CACHE);
    const hit = await cache.match(url);
    if (hit) return await hit.text();
  } catch { /* cache indisponible (navigation privée…) */ }
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(String(res.status));
  const data = (await res.json())?.fields?.data?.stringValue || null;
  if (data && cache) cache.put(url, new Response(data)).catch(() => {});
  return data;
}

function request(key, docId) {
  if (pending.has(key) || !firebaseReady) return;
  pending.add(key);
  fetchMedia(docId).then((data) => { media.set(key, data); }).catch(() => { media.set(key, null); }).finally(() => { pending.delete(key); bump(); });
}

/** small : vignette (cartes, panier, miniatures) ; sinon la grande photo de la fiche */
export function mediaSrc(id, small = false) {
  const docId = id.slice(2);
  if (small) {
    const s = media.get(`${id}_s`);
    if (s) return s;
    if (s === undefined) { request(`${id}_s`, `${docId}_s`); if (!media.has(id)) return BLANK; }
    // pas de petite version : la grande fait l'affaire
  }
  const full = media.get(id);
  if (full) return full;
  if (full === undefined) request(id, docId);
  // en attendant la grande photo, la vignette déjà chargée
  return media.get(`${id}_s`) || BLANK;
}

/** Lance tout de suite le chargement des vignettes du catalogue (sans attendre l'affichage) */
export function prefetchMedia(photos) {
  photos.filter((p) => p?.startsWith('m:')).forEach((p) => mediaSrc(p, true));
}
