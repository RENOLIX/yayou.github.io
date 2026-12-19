import { mediaSrc } from '../data/live.js';

const nf = new Intl.NumberFormat('fr-FR');

/** 5900 → "5 900 DA" */
export const price = (n) => `${nf.format(Math.round(n))} DA`;

/** Path to a file in /public that works under any base URL (GitHub Pages sub-folder). */
export const asset = (p) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`;

/**
 * Product photo URL. `photo` is an Unsplash id (photo-…) or a local path.
 * `view` = [focalX, focalY, zoom] crops a detail view from the same photo.
 */
export function img(photo, w, h = w, view) {
  if (!photo) return '';
  // photo envoyée depuis le panel (gardée dans Firebase)
  if (photo.startsWith('m:')) return mediaSrc(photo, w <= 600);
  // local catalogue photo: produits/<nom> → the 500 or 1100 px webp
  if (photo.startsWith('produits/')) return asset(`${photo}-${w <= 500 ? 500 : 1100}.webp`);
  if (!photo.startsWith('photo-')) return asset(photo);
  let u = `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${w}&h=${h}&q=72`;
  if (view) {
    const [x, y, z = 1] = view;
    u += `&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${z}`;
  }
  return u;
}

export function srcSet(photo, w, ratio = 1, view) {
  if (!photo || photo.startsWith('m:')) return undefined;
  if (photo.startsWith('produits/')) return `${img(photo, w)} 1x, ${img(photo, w * 2)} 2x`;
  if (!photo.startsWith('photo-')) return undefined;
  return [1, 2].map((d) => `${img(photo, w * d, Math.round(w * ratio * d), view)} ${d}x`).join(', ');
}

export const discount = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

export const lineKey = (id, option) => `${id}__${option ?? ''}`;

export function orderNumber() {
  const t = Date.now().toString(36).toUpperCase().slice(-5);
  const r = Math.random().toString(36).toUpperCase().slice(2, 4);
  return `YK-${t}${r}`;
}
