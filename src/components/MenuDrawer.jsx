import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, productsIn } from '../data/products';
import { useStore } from '../context/StoreContext';
import { asset, img } from '../lib/utils';
import Drawer from './Drawer';
import Icon from './Icon';

const FEATURED = ['hiver', 'fille', 'garcon', 'bebe', 'parfums'];

export default function MenuDrawer() {
  const { panel, closePanel, favorites, count, openPanel } = useStore();
  const open = panel === 'menu';
  const [sub, setSub] = useState(null);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const backRef = useRef(null);

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => setSub(null), 400);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);

  useEffect(() => { if (sub) backRef.current?.focus(); }, [sub]);

  const go = (to) => { closePanel(); navigate(to); };
  const subCat = CATEGORIES.find((c) => c.slug === sub);

  const onSearch = (e) => {
    e.preventDefault();
    if (q.trim()) go(`/recherche?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <Drawer open={open} side="left" onClose={closePanel} label="Menu" className="menu-drawer">
      <div className="menu-drawer__head">
        <Link to="/" onClick={closePanel} className="menu-drawer__logo" aria-label="Yayou Kids, accueil">
          <img src={asset('brand/logo-color.png')} alt="" width="753" height="404" />
        </Link>
        <button type="button" className="icon-btn" onClick={closePanel} aria-label="Fermer le menu">
          <Icon name="close" size={26} />
        </button>
      </div>

      <div className="menu-drawer__levels" data-sub={!!sub}>
        {/* ── Level 1 ── */}
        <div className="menu-level" aria-hidden={!!sub} inert={!!sub}>
          <form className="menu-search" onSubmit={onSearch} role="search">
            <Icon name="search" size={20} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Robe, doudoune, parfum…" aria-label="Rechercher un produit" />
          </form>

          <div className="menu-tiles" role="list">
            {FEATURED.map((slug, n) => {
              const c = CATEGORIES.find((x) => x.slug === slug);
              return (
                <Link key={slug} role="listitem" to={`/boutique/${slug}`} onClick={closePanel} className="menu-tile" style={{ '--i': n }}>
                  <img src={img(c.photo, 220, 280)} alt="" loading="lazy" />
                  <span>{c.name}</span>
                </Link>
              );
            })}
          </div>

          <ul className="menu-list">
            {CATEGORIES.map((c, n) => (
              <li key={c.slug} style={{ '--i': n }}>
                {c.types ? (
                  <button type="button" className="menu-list__item" onClick={() => setSub(c.slug)} aria-haspopup="true">
                    <span className={c.accent ? 'is-accent' : undefined}>{c.name}</span>
                    <small>{productsIn(c.slug).length}</small>
                    <Icon name="chevronRight" size={20} />
                  </button>
                ) : (
                  <Link to={`/boutique/${c.slug}`} onClick={closePanel} className="menu-list__item">
                    <span className={c.accent ? 'is-accent' : undefined}>{c.name}</span>
                    <small>{productsIn(c.slug).length}</small>
                    <Icon name="chevronRight" size={20} />
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <ul className="menu-links">
            <li><Link to="/favoris" onClick={closePanel}><Icon name="heart" size={20} />Mes favoris {favorites.length > 0 && <em>{favorites.length}</em>}</Link></li>
            <li><button type="button" onClick={() => openPanel('cart')}><Icon name="bag" size={20} />Mon panier {count > 0 && <em>{count}</em>}</button></li>
            <li><Link to="/compte" onClick={closePanel}><Icon name="user" size={20} />Suivre ma commande</Link></li>
            <li><Link to="/livraison" onClick={closePanel}><Icon name="truck" size={20} />Livraison & paiement</Link></li>
          </ul>

          <div className="menu-promise">
            <p><Icon name="cash" size={20} /> Paiement à la livraison</p>
            <p><Icon name="truck" size={20} /> Livraison partout en Algérie</p>
          </div>
        </div>

        {/* ── Level 2 ── */}
        <div className="menu-level menu-level--sub" aria-hidden={!sub} inert={!sub}>
          {subCat && (
            <>
              <button ref={backRef} type="button" className="menu-back" onClick={() => setSub(null)}>
                <Icon name="chevronLeft" size={20} /> Retour
              </button>
              <Link to={`/boutique/${subCat.slug}`} onClick={closePanel} className="menu-banner">
                <img src={img(subCat.photo, 760, 420, [0.5, 0.3, 1])} alt="" />
                <span>{subCat.title}<small>Tout voir <Icon name="arrowRight" size={16} /></small></span>
              </Link>
              <ul className="menu-list">
                {subCat.types.map((t, n) => (
                  <li key={t} style={{ '--i': n }}>
                    <Link to={`/boutique/${subCat.slug}?type=${encodeURIComponent(t)}`} onClick={closePanel} className="menu-list__item">
                      <span>{t}</span>
                      <small>{productsIn(subCat.slug).filter((p) => p.type === t).length}</small>
                      <Icon name="chevronRight" size={20} />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </Drawer>
  );
}
