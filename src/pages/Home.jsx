import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';
import { Reassurance } from '../components/Footer';
import { CATEGORIES, productsIn } from '../data/products';
import { useStore } from '../context/StoreContext';
import { asset, img } from '../lib/utils';
import usePageTitle from '../lib/usePageTitle';

function Hero() {
  const { paused } = useStore();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <picture>
          <source media="(max-width: 767px)" srcSet={asset('hero/hiver-alger-mobile.webp')} />
          <img
            src={asset('hero/hiver-alger-1839.webp')}
            srcSet={`${asset('hero/hiver-alger-1200.webp')} 1200w, ${asset('hero/hiver-alger-1839.webp')} 1839w`}
            sizes="100vw"
            alt="Une petite fille en robe rouge, sur le dos d’un ours polaire, longe une promenade enneigée d’Alger"
            fetchPriority="high"
            width="1839"
            height="855"
          />
        </picture>
        <div className="hero__snow" data-paused={paused} aria-hidden="true"><span /><span /></div>
        <Link to="/boutique/hiver" className="hero__cta">Découvrir</Link>
      </div>
      <div className="hero__copy">
        <h1 id="hero-title">Un conte d’hiver</h1>
        <p>Alger</p>
        <Link to="/boutique/hiver" className="hero__link">Découvrir la collection</Link>
      </div>
    </section>
  );
}

function Rail({ title, to, products, intro }) {
  return (
    <section className="section">
      <div className="section__head">
        <div>
          <h2>{title}</h2>
          {intro && <p>{intro}</p>}
        </div>
        <Link to={to} className="link-arrow">Tout voir <Icon name="arrowRight" size={16} /></Link>
      </div>
      <div className="grid">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

function Editorial({ photo, title, text, to, cta, flip, tone }) {
  return (
    <section className={`editorial${flip ? ' editorial--flip' : ''}`} data-tone={tone}>
      <Link to={to} className="editorial__media" tabIndex={-1} aria-hidden="true">
        <img src={img(photo, 900, 1000)} srcSet={`${img(photo, 900, 1000)} 1x, ${img(photo, 1600, 1780)} 2x`} alt="" loading="lazy" />
      </Link>
      <div className="editorial__copy">
        <h2>{title}</h2>
        <p>{text}</p>
        <Link to={to} className="btn btn--dark">{cta}</Link>
      </div>
    </section>
  );
}

export default function Home() {
  usePageTitle(null);
  const tiles = CATEGORIES.filter((c) => c.photo);
  return (
    <>
      <Hero />

      <nav className="cats" aria-label="Catégories">
        {tiles.map((c, n) => (
          <Link key={c.slug} to={`/boutique/${c.slug}`} className="cats__item" style={{ '--i': n }}>
            <span className="cats__img"><img src={img(c.photo, 240, 300)} srcSet={`${img(c.photo, 240, 300)} 1x, ${img(c.photo, 480, 600)} 2x`} alt="" loading="lazy" /></span>
            <span className="cats__name">{c.name}</span>
          </Link>
        ))}
      </nav>

      <Rail title="La collection d’hiver" intro="Doudounes, mailles et bottines pour les jours froids." to="/boutique/hiver" products={productsIn('hiver').slice(0, 10)} />

      <Editorial
        photo="photo-1689699544816-05b02ea9ee0b"
        title="Des parfums tout en douceur"
        text="Eaux de senteur légères pour les enfants dès 3 ans, eaux de parfum pour les grands. En 50 ou 100 ml."
        to="/boutique/parfums"
        cta="Découvrir les parfums"
        tone="blush"
      />

      <Rail title="Parfums" to="/boutique/parfums" products={productsIn('parfums').slice(0, 5)} />

      <Editorial
        photo="photo-1766918780914-5df4a5a98c44"
        title="Pour les tout-petits"
        text="Bodies, t-shirts et ensembles naissance, du 1 au 24 mois. De quoi préparer la valise de maternité."
        to="/boutique/bebe"
        cta="Voir l’univers bébé"
        flip
        tone="sky"
      />

      <Rail title="Bébé & chaussures" to="/boutique/bebe" products={[...productsIn('bebe').slice(0, 3), ...productsIn('chaussures').slice(0, 2)]} />

      <Rail title="Petits prix" intro="Quantités limitées." to="/boutique/promos" products={productsIn('promos').slice(0, 5)} />

      <Reassurance />
    </>
  );
}
