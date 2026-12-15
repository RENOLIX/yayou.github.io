import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Reassurance } from '../components/Footer';
import { CATEGORIES, productsIn } from '../data/products';
import { asset, img, srcSet } from '../lib/utils';
import usePageTitle from '../lib/usePageTitle';

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <div className="hero__frame">
          <img
            src={asset('hero/hiver-alger-1839.webp')}
            srcSet={`${asset('hero/hiver-alger-1200.webp')} 1200w, ${asset('hero/hiver-alger-1839.webp')} 1839w`}
            sizes="100vw"
            alt="Une petite fille en robe rouge, sur le dos d’un ours polaire, longe une promenade enneigée d’Alger"
            fetchPriority="high"
            width="1839"
            height="855"
          />
          <Link to="/boutique/hiver" className="hero__cta">Découvrir</Link>
        </div>
        <div className="hero__snow" aria-hidden="true"><span /><span /></div>
      </div>
      {/* the title is painted into the photo; this copy is for screen readers and search engines */}
      <h1 id="hero-title" className="sr-only">Un conte d’hiver, Alger</h1>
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
        <Link to={to} className="link-arrow">Tout voir</Link>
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
        <img src={img(photo, 900, 1000)} srcSet={srcSet(photo, 600)} alt="" loading="lazy" />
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
            <span className="cats__img"><img src={img(c.photo, 240, 300)} srcSet={srcSet(c.photo, 240)} style={{ objectPosition: c.pos }} alt="" loading="lazy" /></span>
            <span className="cats__name">{c.name}</span>
          </Link>
        ))}
      </nav>

      <Rail title="La collection d’hiver" intro="Ensembles en maille, vestes douillettes et blousons fourrés." to="/boutique/hiver" products={productsIn('hiver').slice(0, 10)} />

      <Editorial
        photo="produits/ensemble-gilet-sherpa-cargo"
        title="Des ensembles garçon déjà assortis"
        text="Gilet, pull et pantalon pensés ensemble : une tenue complète en une seule commande, de 2 à 12 ans."
        to="/boutique/garcon"
        cta="Voir les ensembles garçon"
        tone="sky"
      />

      <Rail title="Chaussures" intro="Baskets et mocassins, du 20 au 38." to="/boutique/chaussures" products={productsIn('chaussures')} />

      <Editorial
        photo="produits/ensemble-robe-noeud-veste"
        title="La tenue complète, jusqu’aux barrettes"
        text="Robe en maille, veste caramel, collants et nœuds assortis : tout est dans le colis."
        to="/produit/ensemble-robe-noeud-veste"
        cta="Voir la tenue"
        flip
        tone="blush"
      />

      <Rail title="Petits prix" intro="Quantités limitées." to="/boutique/promos" products={productsIn('promos').slice(0, 5)} />

      <Reassurance />
    </>
  );
}
