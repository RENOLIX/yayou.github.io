import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import ProductCard from '../components/ProductCard';
import QtyStepper from '../components/QtyStepper';
import { PRODUCTS, categoryBySlug, productById } from '../data/products';
import { useStore } from '../context/StoreContext';
import usePageTitle from '../lib/usePageTitle';
import { discount, img, price } from '../lib/utils';
import NotFound from './NotFound';

function Gallery({ p }) {
  const [fx, fy] = p.focal ?? [0.5, 0.5];
  const views = [
    [fx, fy, 1],
    [fx, Math.max(0.2, fy - 0.08), 1.7],
    [Math.min(0.8, fx + 0.06), Math.min(0.8, fy + 0.12), 2.4],
  ];
  const [active, setActive] = useState(0);

  return (
    <div className="gallery">
      <div className="gallery__thumbs" role="tablist" aria-label="Photos du produit">
        {views.map((v, n) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-selected={active === n}
            aria-label={`Photo ${n + 1}`}
            onClick={() => setActive(n)}
          >
            <img src={img(p.photo, 120, 150, v)} alt="" />
          </button>
        ))}
      </div>
      <div className="gallery__main">
        {views.map((v, n) => (
          <img
            key={n}
            src={img(p.photo, 900, 1100, v)}
            srcSet={`${img(p.photo, 900, 1100, v)} 1x, ${img(p.photo, 1400, 1711, v)} 2x`}
            alt={n === 0 ? p.name : ''}
            data-active={active === n}
            loading={n === 0 ? 'eager' : 'lazy'}
          />
        ))}
        <div className="gallery__dots" aria-hidden="true">
          {views.map((_, n) => <span key={n} data-active={active === n} />)}
        </div>
      </div>
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false }) {
  return (
    <details className="acc" open={defaultOpen}>
      <summary>{title}<Icon name="plus" size={18} /></summary>
      <div className="acc__body">{children}</div>
    </details>
  );
}

// Remount per product so option, quantity and gallery start fresh on every product.
export default function ProductRoute() {
  const { id } = useParams();
  return <Product key={id} id={id} />;
}

function defaultOption(p) {
  // single option (perfume volumes, one size): preselect the first available
  const first = p?.options?.find((o) => !o.soldOut);
  return p?.options?.length === 1 || p?.category === 'parfums' ? first?.label ?? null : null;
}

function Product({ id }) {
  const p = productById(id);
  const { add, toggleFavorite, isFavorite } = useStore();
  const [option, setOption] = useState(() => defaultOption(p));
  const [qty, setQty] = useState(1);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);
  usePageTitle(p?.name);

  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(t);
  }, [added]);

  if (!p) return <NotFound />;

  const cat = categoryBySlug(p.category);
  const opt = p.options?.find((o) => o.label === option);
  const unit = opt?.price ?? p.price;
  const off = discount(p);
  const fav = isFavorite(p.id);
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 5);

  const onAdd = () => {
    if (p.options?.length && !option) { setError(true); return; }
    add(p.id, option, qty);
    setAdded(true);
  };

  return (
    <div className="product">
      <nav className="crumbs product__crumbs" aria-label="Fil d’Ariane">
        <Link to="/">Accueil</Link><Icon name="chevronRight" size={14} />
        <Link to={`/boutique/${cat.slug}`}>{cat.name}</Link><Icon name="chevronRight" size={14} />
        <span aria-current="page">{p.name}</span>
      </nav>

      <div className="product__layout">
        <Gallery p={p} />

        <div className="product__info">
          <span className="product__line">{p.line}</span>
          <h1>{p.name}</h1>
          <span className="product__ref">Réf. {p.id.toUpperCase()}</span>

          <div className="product__price">
            <strong className={off ? 'is-sale' : undefined}>{price(unit)}</strong>
            {p.oldPrice && !opt?.price && <s>{price(p.oldPrice)}</s>}
            {off > 0 && <span className="badge badge--sale">-{off}%</span>}
          </div>

          <p className="product__stock"><span /> En stock, expédié sous 24 à 48 h</p>
          <p className="product__desc">{p.description}</p>

          {p.options?.length > 0 && (
            <fieldset className="opts" data-error={error}>
              <legend>
                {p.optionName}{option && <> : <strong>{option}</strong></>}
                {p.category !== 'parfums' && <Link to="/livraison#tailles" className="opts__guide"><Icon name="ruler" size={18} /> Guide des tailles</Link>}
              </legend>
              <div className="opts__list">
                {p.options.map((o) => (
                  <label key={o.label} className="opt" data-soldout={o.soldOut}>
                    <input
                      type="radio"
                      name="option"
                      value={o.label}
                      checked={option === o.label}
                      disabled={o.soldOut}
                      onChange={() => { setOption(o.label); setError(false); }}
                    />
                    <span>{o.label}{o.price && <small>{price(o.price)}</small>}</span>
                  </label>
                ))}
              </div>
              {error && <p className="field-error" role="alert">Choisissez une {p.optionName.toLowerCase()} pour ajouter l’article au panier.</p>}
            </fieldset>
          )}

          <div className="product__buy">
            <QtyStepper value={qty} onChange={(v) => setQty(Math.max(1, v))} />
            <button type="button" className="btn btn--dark btn--lg product__add" data-added={added} onClick={onAdd}>
              {added ? <><Icon name="check" size={18} stroke={2} /> Ajouté au panier</> : <>Ajouter au panier <Icon name="bag" size={18} /></>}
            </button>
          </div>
          <button type="button" className="product__fav" onClick={() => toggleFavorite(p.id)} aria-pressed={fav}>
            <Icon name="heart" size={20} filled={fav} /> {fav ? 'Dans mes favoris' : 'Ajouter à mes favoris'}
          </button>

          <ul className="product__perks">
            <li><Icon name="cash" size={22} stroke={1.4} /><span><strong>Paiement à la livraison</strong>Rien à payer en ligne.</span></li>
            <li><Icon name="truck" size={22} stroke={1.4} /><span><strong>Domicile ou bureau</strong>Livraison dans toute l’Algérie.</span></li>
          </ul>

          <div className="product__accs">
            {p.notes ? (
              <Accordion title="Notes olfactives" defaultOpen>
                <dl className="notes">
                  <div><dt>Tête</dt><dd>{p.notes.top}</dd></div>
                  <div><dt>Cœur</dt><dd>{p.notes.heart}</dd></div>
                  <div><dt>Fond</dt><dd>{p.notes.base}</dd></div>
                </dl>
              </Accordion>
            ) : (
              <Accordion title="Composition & entretien" defaultOpen>
                {p.color && <p><strong>Couleur :</strong> {p.color}</p>}
                <p><strong>Matière :</strong> {p.composition}</p>
                <p><strong>Entretien :</strong> {p.care}</p>
              </Accordion>
            )}
            <Accordion title="Livraison">
              <p>À domicile ou au bureau du transporteur, dans les 58 wilayas. Le prix exact s’affiche à la commande selon votre wilaya.</p>
              <Link to="/livraison" className="link-arrow">Tarifs et délais <Icon name="arrowRight" size={14} /></Link>
            </Accordion>
            <Accordion title="Paiement">
              <p>Vous réglez en espèces au livreur, à la réception du colis. Nous vous appelons avant l’envoi pour confirmer la commande.</p>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <div className="section__head"><h2>Vous aimerez aussi</h2>
            <Link to={`/boutique/${cat.slug}`} className="link-arrow">Tout voir <Icon name="arrowRight" size={16} /></Link>
          </div>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div>
        </section>
      )}

      <div className="sticky-buy" aria-hidden="true">
        <div><span>{p.name}</span><strong>{price(unit)}</strong></div>
        <button type="button" className="btn btn--dark" tabIndex={-1} onClick={onAdd}>{added ? 'Ajouté' : 'Ajouter'}</button>
      </div>
    </div>
  );
}
