import { Link, useParams, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';
import { CATEGORIES, PRODUCTS, categoryBySlug, productsIn, searchProducts } from '../data/products';
import usePageTitle from '../lib/usePageTitle';
import { img } from '../lib/utils';
import NotFound from './NotFound';

const SORTS = {
  pertinence: { label: 'Pertinence', fn: () => 0 },
  'prix-asc': { label: 'Prix croissant', fn: (a, b) => a.price - b.price },
  'prix-desc': { label: 'Prix décroissant', fn: (a, b) => b.price - a.price },
  nouveautes: { label: 'Nouveautés', fn: (a, b) => Number(!!b.isNew) - Number(!!a.isNew) },
};

export default function Shop({ search = false }) {
  const { slug = 'tout' } = useParams();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type');
  const sort = SORTS[params.get('tri')] ? params.get('tri') : 'pertinence';

  const cat = search ? null : categoryBySlug(slug);
  usePageTitle(search ? `Recherche « ${q} »` : cat?.title ?? 'Toute la boutique');
  if (!search && slug !== 'tout' && !cat) return <NotFound />;

  const base = search ? searchProducts(q) : slug === 'tout' ? PRODUCTS : productsIn(slug);
  const types = [...new Set(base.map((p) => p.type))];
  const list = [...base.filter((p) => !type || p.type === type)].sort(SORTS[sort].fn);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const title = search ? `Résultats pour « ${q} »` : cat?.title ?? 'Toute la boutique';

  return (
    <div className="shop">
      <header className="shop__head" data-has-photo={!!cat?.photo}>
        {cat?.photo && <img className="shop__photo" src={img(cat.photo, 1600, 520, [0.5, 0.35, 1])} style={{ objectPosition: cat.pos }} alt="" />}
        <div className="shop__title">
          <nav className="crumbs" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link><span className="crumbs__sep" aria-hidden="true">/</span>
            <span aria-current="page">{search ? 'Recherche' : cat?.name ?? 'Boutique'}</span>
          </nav>
          <h1>{title}</h1>
          {cat?.intro && <p>{cat.intro}</p>}
        </div>
      </header>

      {!search && (
        <nav className="shop__cats" aria-label="Autres catégories">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to={`/boutique/${c.slug}`} className="chip" data-active={c.slug === slug}>{c.name}</Link>
          ))}
        </nav>
      )}

      <div className="shop__bar">
        <div className="shop__types" role="group" aria-label="Filtrer par type">
          {types.length > 1 && (
            <>
              <button type="button" className="chip" data-active={!type} onClick={() => setParam('type', null)}>Tout</button>
              {types.map((t) => (
                <button key={t} type="button" className="chip" data-active={type === t} onClick={() => setParam('type', t)}>{t}</button>
              ))}
            </>
          )}
        </div>
        <div className="shop__sort">
          <span>{list.length} article{list.length > 1 ? 's' : ''}</span>
          <label className="select">
            <span className="sr-only">Trier par</span>
            <select value={sort} onChange={(e) => setParam('tri', e.target.value === 'pertinence' ? null : e.target.value)}>
              {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
            <Icon name="chevronDown" size={16} />
          </label>
        </div>
      </div>

      {list.length ? (
        <div className="grid grid--shop">
          {list.map((p, n) => <ProductCard key={p.id} product={p} eager={n < 4} />)}
        </div>
      ) : (
        <div className="empty">
          <p className="empty__title">Rien à afficher pour le moment</p>
          <p>{search ? 'Vérifiez l’orthographe ou essayez un mot plus simple, comme « ensemble » ou « baskets ».' : 'Retirez le filtre pour voir toute la catégorie.'}</p>
          <Link to="/boutique/tout" className="btn btn--dark">Voir toute la boutique</Link>
        </div>
      )}
    </div>
  );
}
