/* Lien boutique ↔ Firebase (chargé après l'affichage, version légère sans temps réel).
   Le site lit 3 documents : le catalogue publié par le panel, les catégories et les tarifs
   de livraison. Les commandes partent dans la collection « orders ». */
import { initializeApp } from 'firebase/app';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig, 'yayou-boutique');
const db = getFirestore(app);

const read = (path) => getDoc(doc(db, path)).then((s) => (s.exists() ? s.data() : null));

/** undefined = lecture impossible (on garde ce qu'on avait) ; null = pas encore créé dans le panel */
export async function fetchAll() {
  const [catalog, cats, ship] = await Promise.all(
    ['pub/catalog', 'settings/categories', 'settings/shipping'].map((p) => read(p).catch(() => undefined)),
  );
  return {
    items: catalog === undefined ? undefined : catalog?.items || null,
    tree: cats === undefined ? undefined : cats?.tree || null,
    rates: ship === undefined ? undefined : ship?.rates || null,
  };
}

export const getMedia = (id) => read(`media/${id}`).then((d) => d?.data || null);

/** Enregistre la commande ; si le numéro existe déjà (très rare), on en tire un autre. */
export async function createOrder(order, renumber) {
  let o = order;
  for (let i = 0; i < 3; i += 1) {
    try {
      await setDoc(doc(db, 'orders', o.number), { ...o, createdAt: serverTimestamp() });
      return o.number;
    } catch (e) {
      if (!String(e?.code).includes('permission') || i === 2) throw e;
      o = { ...o, number: renumber() };
    }
  }
  return o.number;
}
