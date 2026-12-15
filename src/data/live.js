/* Catalogue en direct : ce que l'équipe publie depuis le panel (/admin/) remplace le catalogue
   de départ de products.js. Dernière version gardée dans le navigateur pour un affichage immédiat. */
import { useSyncExternalStore } from 'react';
import { firebaseReady } from '../firebase-config.js';
import { applyCatalog } from './products.js';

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
    bump();
  }).catch(() => {});
}

// ---------- Photos envoyées depuis le panel (« m:<id> », gardées dans Firestore) ----------
const media = new Map();
const pending = new Set();
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export function mediaSrc(id) {
  if (media.has(id)) return media.get(id) || BLANK;
  if (!pending.has(id) && firebaseReady) {
    pending.add(id);
    import('../cloud.js').then(({ getMedia }) => getMedia(id.slice(2))).then((data) => {
      media.set(id, data);
      pending.delete(id);
      bump();
    }).catch(() => pending.delete(id));
  }
  return BLANK;
}
