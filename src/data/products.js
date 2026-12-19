// Catalogue Yayou Kids. Chaque photo vit dans public/produits/<nom>-500.webp et -1100.webp ;
// `photo` est la photo principale, `images` la galerie de la fiche produit.
// Les prix sont à ajuster : ce sont des valeurs de départ.

const AGES = ['2 ans', '3 ans', '4 ans', '5 ans', '6 ans', '8 ans', '10 ans', '12 ans'];
const SMALL_SHOES = ['20', '21', '22', '23', '24', '25', '26', '27'];
const BIG_SHOES = ['28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38'];

const sizes = (list, soldOut = []) => list.map((label) => ({ label, soldOut: soldOut.includes(label) }));
const P = (name) => `produits/${name}`;

// Une catégorie sans produit (bébé, accessoires…) est masquée partout jusqu’à ce qu’on
// y ajoute un article, sauf si elle a `alwaysShow` (parfums : « bientôt disponible »).
export const ALL_CATEGORIES = [
  { slug: 'hiver', name: 'Hiver', accent: true, photo: P('ensemble-robe-noeud-veste'), pos: '50% 45%',
    title: 'Un conte d’hiver', intro: 'Mailles, vestes douillettes et blousons fourrés pour les jours froids.' },
  { slug: 'fille', name: 'Fille', photo: P('ensemble-veste-tweed-velours'), pos: '50% 22%',
    title: 'Fille', intro: 'Ensembles tweed, jupes écossaises et robes en maille, de 2 à 12 ans.',
    types: ['Ensembles', 'Robes'] },
  { slug: 'garcon', name: 'Garçon', photo: P('ensemble-veste-fourrure'), pos: '50% 22%',
    title: 'Garçon', intro: 'Blousons, pulls jacquard et ensembles prêts à porter, de 2 à 12 ans.',
    types: ['Ensembles', 'Blousons'] },
  { slug: 'bebe', name: 'Bébé', title: 'Bébé', intro: 'Bodies et ensembles naissance, de 1 à 24 mois.' },
  { slug: 'chaussures', name: 'Chaussures', photo: P('baskets-daim-marine'), pos: '50% 55%',
    title: 'Chaussures', intro: 'Baskets et mocassins, du 20 au 38.',
    types: ['Baskets', 'Mocassins'] },
  { slug: 'accessoires', name: 'Accessoires', title: 'Accessoires', intro: 'Nœuds, bonnets et petites douceurs pour compléter la tenue.' },
  { slug: 'parfums', name: 'Parfums', title: 'Parfums', alwaysShow: true, photo: 'photo-1647507653704-bde7f2d6dbf0', soon: 'Nos parfums arrivent très bientôt en boutique.', intro: 'Eaux de senteur pour les enfants, eaux de parfum pour toute la famille.' },
  { slug: 'promos', name: 'Promos', title: 'Promotions', intro: 'Nos pièces à prix doux, en quantité limitée.' },
];

const KNIT_CARE = 'Lavage à 30 °C en cycle délicat, sécher à plat.';

export const PRODUCTS = [
  // ── Fille ───────────────────────────────────────────────
  { id: 'ensemble-veste-tweed-velours', name: 'Ensemble veste en tweed et jupe en velours', category: 'fille', type: 'Ensembles',
    line: 'Fille · Cérémonie', price: 8900, photo: P('ensemble-veste-tweed-velours'), collections: ['hiver'],
    color: 'Écru & noir', optionName: 'Taille', options: sizes(AGES), badge: 'Best-seller',
    description: 'Veste courte en tweed écru et noir, bordée de franges, à boutons nacrés. Elle se porte sur un sous-pull blanc col montant et une jupe à volants en velours noir.',
    composition: 'Veste tweed polyester, jupe velours, sous-pull maille.', care: 'Lavage à 30 °C sur l’envers, ne pas essorer la veste.' },
  { id: 'ensemble-trench-robe-tweed', name: 'Trench noir et robe tweed à nœud', category: 'fille', type: 'Ensembles',
    line: 'Fille · Cérémonie', price: 9500, photo: P('ensemble-trench-robe-tweed'), collections: ['hiver'],
    color: 'Noir & blanc', optionName: 'Taille', options: sizes(AGES, ['12 ans']), isNew: true,
    description: 'Un trench noir croisé à ceinture de manches, sur une robe sans manches en tweed blanc et noir, marquée à la taille d’un grand nœud.',
    composition: 'Trench polyester doublé, robe tweed polyester.', care: 'Lavage à 30 °C, repassage doux.' },
  { id: 'ensemble-blouson-jupe-ecossaise', name: 'Blouson simili cuir et jupe écossaise', category: 'fille', type: 'Ensembles',
    line: 'Fille · Hiver', price: 7900, oldPrice: 9200, photo: P('ensemble-blouson-jupe-ecossaise'), collections: ['hiver'],
    color: 'Noir & gris', optionName: 'Taille', options: sizes(AGES),
    description: 'Blouson court en simili cuir à pressions et fronces aux épaules, pull gris chiné et jupe écossaise noire et blanche à volant.',
    composition: 'Blouson polyuréthane doublé, pull maille, jupe polyester.', care: 'Blouson : nettoyer à l’éponge. Jupe et pull : 30 °C.' },
  { id: 'ensemble-cardigan-noeud-bleu', name: 'Cardigan à nœud bleu et jupe écossaise', category: 'fille', type: 'Ensembles',
    line: 'Fille · Hiver', price: 6900, photo: P('ensemble-cardigan-noeud-bleu'), collections: ['hiver'],
    color: 'Chocolat & bleu ciel', optionName: 'Taille', options: sizes(AGES, ['2 ans']), isNew: true,
    description: 'Cardigan chocolat en maille pailletée, col lavallière bleu ciel noué, et jupe écossaise bleue et marron à deux volants.',
    composition: 'Cardigan maille acrylique, nœud satin, jupe polyester.', care: KNIT_CARE },
  { id: 'ensemble-robe-noeud-veste', name: 'Robe en maille à col nœud et veste caramel', category: 'fille', type: 'Robes',
    line: 'Fille · Hiver', price: 8500, photo: P('ensemble-robe-noeud-veste'), collections: ['hiver'],
    color: 'Crème & caramel', optionName: 'Taille', options: sizes(AGES),
    description: 'Robe crème en maille côtelée avec un grand col nœud, veste courte caramel à boutons dorés. Collants ajourés et barrettes nœuds assortis inclus.',
    composition: 'Robe maille, veste lainage, collants coton.', care: KNIT_CARE },

  // ── Garçon ──────────────────────────────────────────────
  { id: 'blouson-aviateur-fourrure', name: 'Blouson aviateur col fausse fourrure', category: 'garcon', type: 'Blousons',
    line: 'Garçon · Hiver', price: 7500, photo: P('blouson-aviateur-fourrure'),
    images: [P('blouson-aviateur-fourrure'), P('blouson-aviateur-fourrure-2')], collections: ['hiver'],
    color: 'Noir', optionName: 'Taille', options: sizes(AGES, ['10 ans']), badge: 'Best-seller',
    description: 'Blouson matelassé en simili cuir noir, col amovible en fausse fourrure beige, deux poches à rabat et brodé « YC » sur la poitrine. Bord-côtes aux poignets et à la taille.',
    composition: 'Simili cuir polyuréthane, garnissage ouatine, col fausse fourrure.', care: 'Nettoyer à l’éponge humide.' },
  { id: 'ensemble-veste-fourrure', name: 'Veste fausse fourrure chocolat et pull torsadé', category: 'garcon', type: 'Ensembles',
    line: 'Garçon · Hiver', price: 8200, photo: P('ensemble-veste-fourrure'), collections: ['hiver'],
    color: 'Chocolat & crème', optionName: 'Taille', options: sizes(AGES), isNew: true,
    description: 'Veste zippée toute douce en fausse fourrure chocolat, pull crème torsadé et pantalon noir droit.',
    composition: 'Veste fausse fourrure polyester, pull maille, pantalon coton.', care: KNIT_CARE },
  { id: 'ensemble-pull-jacquard-vert', name: 'Pull jacquard vert sapin et jean noir', category: 'garcon', type: 'Ensembles',
    line: 'Garçon · Hiver', price: 6500, oldPrice: 7900, photo: P('ensemble-pull-jacquard-vert'), collections: ['hiver'],
    color: 'Écru & vert sapin', optionName: 'Taille', options: sizes(AGES),
    description: 'Pull écru à motif jacquard vert sapin sur l’empiècement et les poignets, avec un jean noir délavé.',
    composition: 'Pull maille acrylique, jean coton.', care: KNIT_CARE },
  { id: 'ensemble-doudoune-polo-jean', name: 'Doudoune sans manches, polo maille et jean', category: 'garcon', type: 'Ensembles',
    line: 'Garçon · Hiver', price: 8900, photo: P('ensemble-doudoune-polo-jean'), collections: ['hiver'],
    color: 'Beige & taupe', optionName: 'Taille', options: sizes(AGES, ['3 ans']),
    description: 'Doudoune sans manches beige à capuche et poches zippées, polo en maille côtelée taupe et jean brut droit.',
    composition: 'Doudoune polyester ouatiné, polo maille, jean coton.', care: 'Lavage à 30 °C.' },
  { id: 'ensemble-gilet-sherpa-cargo', name: 'Gilet col sherpa, pull jacquard et cargo', category: 'garcon', type: 'Ensembles',
    line: 'Garçon · Hiver', price: 8500, photo: P('ensemble-gilet-sherpa-cargo'), collections: ['hiver'],
    color: 'Camel & chocolat', optionName: 'Taille', options: sizes(AGES),
    description: 'Gilet matelassé camel à col sherpa, pull crème à motif zigzag et pantalon cargo chocolat resserré aux chevilles.',
    composition: 'Gilet polyester ouatiné, pull maille, cargo coton.', care: 'Lavage à 30 °C.' },

  // ── Chaussures ──────────────────────────────────────────
  { id: 'baskets-daim-marine', name: 'Baskets daim marine à bandes blanches', category: 'chaussures', type: 'Baskets',
    line: 'Chaussures · Petits', price: 4500, photo: P('baskets-daim-marine'),
    color: 'Marine', optionName: 'Pointure', options: sizes(SMALL_SHOES), isNew: true,
    description: 'Baskets basses en suédine marine, trois bandes blanches, gros lacets plats et semelle blanche souple.',
    composition: 'Dessus suédine, semelle caoutchouc.', care: 'Brosser à sec, nettoyer la semelle à l’éponge.' },
  { id: 'baskets-daim-beige', name: 'Baskets daim beige à bandes noires', category: 'chaussures', type: 'Baskets',
    line: 'Chaussures', price: 6500, photo: P('baskets-daim-beige'),
    color: 'Beige & noir', optionName: 'Pointure', options: sizes(BIG_SHOES, ['38']),
    description: 'Baskets en suédine beige, trois bandes noires, col noir rembourré et semelle blanche sur gomme.',
    composition: 'Dessus suédine, semelle caoutchouc.', care: 'Brosser à sec.' },
  { id: 'baskets-blanches-or', name: 'Baskets blanches à logo doré', category: 'chaussures', type: 'Baskets',
    line: 'Chaussures', price: 5900, oldPrice: 6900, photo: P('baskets-blanches-or'),
    color: 'Blanc', optionName: 'Pointure', options: sizes(BIG_SHOES),
    description: 'Baskets blanches en simili cuir, lacets plats, logo doré et semelle plateforme crantée.',
    composition: 'Dessus polyuréthane, semelle caoutchouc.', care: 'Nettoyer à l’éponge humide.' },
  { id: 'mocassins-chaine-doree', name: 'Mocassins beige à chaîne dorée', category: 'chaussures', type: 'Mocassins',
    line: 'Chaussures · Cérémonie', price: 5500, photo: P('mocassins-chaine-doree'),
    color: 'Beige', optionName: 'Pointure', options: sizes(BIG_SHOES, ['28']),
    description: 'Mocassins en suédine beige rosé avec un mors en chaîne dorée et une semelle chocolat crantée.',
    composition: 'Dessus suédine, semelle caoutchouc.', care: 'Brosser à sec.' },
];

// catégories visibles (recalculées quand le panel publie un nouveau catalogue)
export const CATEGORIES = [];
function refreshCategories() {
  CATEGORIES.splice(0, CATEGORIES.length, ...ALL_CATEGORIES.filter((c) => c.alwaysShow || productsIn(c.slug).length > 0));
}
refreshCategories();

// ---------- Catalogue publié depuis le panel ----------
const LOCAL_CATS = ALL_CATEGORIES.map((c) => ({ ...c }));

/** Résumé publié par le panel (pub/catalog) → produit de la boutique */
function fromSummary(id, raw) {
  const x = JSON.parse(raw);
  const c = x.c || [];
  return {
    id, name: x.n, category: c[0] || '', collections: c.slice(1), type: x.t || '', line: x.l || '', color: x.col || '',
    optionName: x.on || 'Taille', price: x.p, oldPrice: x.o || undefined,
    photo: (x.i || [])[0] || '', images: (x.i || []).length > 1 ? x.i : undefined,
    options: (x.v || []).map(([label, price, stock]) => ({ label, soldOut: stock === 0, ...(price && price !== x.p ? { price } : {}) })),
    soldOut: !(x.v || []).length && x.st === 0,
    description: x.d || '', composition: x.cp || '', care: x.ca || '',
    isNew: Boolean(x.nw), best: Boolean(x.bs), rank: x.r || 0, active: x.a !== 0,
  };
}

const slugOf = (v) => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Types du panel (ex. « garcon-ensembles ») → catégorie parente + nom du type */
function typeIndex(tree) {
  const map = new Map();
  if (tree) {
    tree.forEach((t) => (t.children || []).forEach((k) => map.set(k.slug, { parent: t.slug, label: k.label })));
  } else {
    LOCAL_CATS.forEach((c) => (c.types || []).forEach((label) => map.set(slugOf(`${c.slug}-${label}`), { parent: c.slug, label })));
  }
  return map;
}

/** Range le produit dans une catégorie qui existe sur le site, même si le panel a choisi un type */
function placeProduct(p, types) {
  const slugs = [p.category, ...p.collections].filter(Boolean);
  const resolved = [];
  let type = p.type;
  for (const slug of slugs) {
    const t = types.get(slug);
    const real = t ? t.parent : slug;
    if (t && !type) type = t.label;
    if (!resolved.includes(real)) resolved.push(real);
  }
  const main = resolved.find((x) => x !== 'hiver' && ALL_CATEGORIES.some((c) => c.slug === x)) || resolved[0] || '';
  return { ...p, category: main, collections: resolved.filter((x) => x !== main), type };
}

/** Remplace le catalogue de départ par celui du panel (produits, catégories). */
export function applyCatalog({ items, tree }) {
  if (tree) {
    const cats = tree.map((t) => {
      const base = LOCAL_CATS.find((c) => c.slug === t.slug) || {};
      return {
        ...base, slug: t.slug, name: t.label, title: base.slug === 'hiver' ? base.title : t.label,
        intro: t.intro ?? base.intro ?? '', photo: t.img || base.photo,
        types: (t.children || []).map((k) => k.label),
      };
    });
    if (!cats.some((c) => c.slug === 'promos')) cats.push(LOCAL_CATS.find((c) => c.slug === 'promos'));
    ALL_CATEGORIES.splice(0, ALL_CATEGORIES.length, ...cats);
  }
  if (items) {
    const types = typeIndex(tree);
    const list = [];
    for (const [id, raw] of Object.entries(items)) {
      try { const p = placeProduct(fromSummary(id, raw), types); if (p.active) list.push(p); } catch { /* fiche illisible */ }
    }
    list.sort((a, b) => a.rank - b.rank);
    PRODUCTS.splice(0, PRODUCTS.length, ...list);
  }
  refreshCategories();
}

export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const categoryBySlug = (slug) => ALL_CATEGORIES.find((c) => c.slug === slug);

export function productsIn(slug) {
  if (slug === 'promos') return PRODUCTS.filter((p) => p.oldPrice);
  if (slug === 'hiver') return PRODUCTS.filter((p) => p.collections?.includes('hiver'));
  if (!slug || slug === 'tout') return PRODUCTS;
  return PRODUCTS.filter((p) => p.category === slug);
}

export function searchProducts(q) {
  const n = normalize(q);
  if (!n) return [];
  return PRODUCTS.filter((p) =>
    normalize(`${p.name} ${p.line} ${p.type} ${p.color ?? ''} ${categoryBySlug(p.category)?.name}`).includes(n));
}

export function normalize(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}
