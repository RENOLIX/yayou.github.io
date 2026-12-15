import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ANNOUNCEMENTS } from '../config';
import { CATEGORIES, productsIn } from '../data/products';
import { useStore } from '../context/StoreContext';
import { asset, img, price } from '../lib/utils';
import Icon from './Icon';

function AnnouncementBar() {
  const { paused, setPaused } = useStore();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % ANNOUNCEMENTS.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div className="announce">
      <button
        type="button"
        className="announce__pause"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Relancer les animations' : 'Mettre les animations en pause'}
      >
        <Icon name={paused ? 'play' : 'pause'} size={14} stroke={2} filled={paused} />
      </button>
      <div className="announce__track" aria-live="polite">
        {ANNOUNCEMENTS.map((a, n) => (
          <Link key={a.text} to={a.to} className="announce__msg" data-active={n === i} tabIndex={n === i ? 0 : -1} aria-hidden={n !== i}>
            <Icon name={a.icon} size={15} />
            {a.text}
          </Link>
        ))}
      </div>
    </div>
  );
}

function MegaPanel({ cat, onClose }) {
  const picks = productsIn(cat.slug).slice(0, 3);
  return (
    <div className="mega" onMouseLeave={onClose}>
      <div className="mega__inner">
        <div className="mega__col">
          <p className="mega__title">{cat.title}</p>
          <Link to={`/boutique/${cat.slug}`} onClick={onClose}>Tout voir</Link>
          {cat.types?.map((t) => (
            <Link key={t} to={`/boutique/${cat.slug}?type=${encodeURIComponent(t)}`} onClick={onClose}>{t}</Link>
          ))}
        </div>
        <div className="mega__picks">
          {picks.map((p) => (
            <Link key={p.id} to={`/produit/${p.id}`} className="mega__pick" onClick={onClose}>
              <img src={img(p.photo, 260, 300, p.focal ? [...p.focal, 1] : undefined)} alt="" loading="lazy" />
              <span>{p.name}</span>
              <strong>{price(p.price)}</strong>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const { count, openPanel, favorites } = useStore();
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState(false);
  const [mega, setMega] = useState(null);
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);
  const megaTimer = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMega(null); }, [pathname]);

  // little bounce on the bag when something is added
  useEffect(() => {
    if (count > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 450);
      prevCount.current = count;
      return () => clearTimeout(t);
    }
    prevCount.current = count;
    return undefined;
  }, [count]);

  const overlay = isHome && !scrolled && !hover && !mega;
  const navCats = CATEGORIES;

  const openMega = (slug) => {
    clearTimeout(megaTimer.current);
    megaTimer.current = setTimeout(() => setMega(slug), 120);
  };
  const closeMega = () => {
    clearTimeout(megaTimer.current);
    setMega(null);
  };

  return (
    <div
      className="site-top"
      data-overlay={overlay}
      data-scrolled={scrolled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); closeMega(); }}
    >
      <AnnouncementBar />
      <header className="header">
        <div className="header__row">
          <div className="header__left">
            <button type="button" className="icon-btn" onClick={() => openPanel('menu')} aria-label="Ouvrir le menu">
              <Icon name="menu" size={26} />
            </button>
            <button type="button" className="icon-btn only-mobile" onClick={() => openPanel('search')} aria-label="Rechercher">
              <Icon name="search" size={24} />
            </button>
            <nav className="header__services only-desktop" aria-label="Services">
              <Link to="/livraison">Livraison</Link>
              <Link to="/compte">Mes commandes</Link>
            </nav>
          </div>

          <Link to="/" className="logo" aria-label="Yayou Kids, accueil">
            <img className="logo__white" src={asset('brand/logo-white.png')} alt="" width="753" height="404" />
            <img className="logo__color" src={asset('brand/logo-color.png')} alt="" width="753" height="404" />
          </Link>

          <div className="header__right">
            <button type="button" className="icon-btn only-desktop" onClick={() => openPanel('search')} aria-label="Rechercher">
              <Icon name="search" size={24} />
            </button>
            <Link to="/favoris" className="icon-btn only-desktop" aria-label={`Mes favoris (${favorites.length})`}>
              <Icon name="heart" size={24} />
              {favorites.length > 0 && <span className="dot" />}
            </Link>
            <Link to="/compte" className="icon-btn" aria-label="Mon espace">
              <Icon name="user" size={24} />
            </Link>
            <button type="button" className="icon-btn bag" data-bump={bump} onClick={() => openPanel('cart')} aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`}>
              <Icon name="bag" size={25} />
              <span className="bag__count" data-empty={count === 0}>{count}</span>
            </button>
          </div>
        </div>

        <nav className="header__nav only-desktop" aria-label="Catégories">
          {navCats.map((c) => (
            <NavLink
              key={c.slug}
              to={`/boutique/${c.slug}`}
              className={({ isActive }) => `nav-link${c.accent ? ' nav-link--accent' : ''}${isActive ? ' is-active' : ''}`}
              onMouseEnter={() => (c.types ? openMega(c.slug) : closeMega())}
              onFocus={() => closeMega()}
            >
              {c.name}
            </NavLink>
          ))}
        </nav>
      </header>
      {mega && <MegaPanel cat={CATEGORIES.find((c) => c.slug === mega)} onClose={closeMega} />}
    </div>
  );
}
