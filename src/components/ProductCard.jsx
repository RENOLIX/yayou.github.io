import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { discount, img, price, srcSet } from '../lib/utils';
import Icon from './Icon';

export default function ProductCard({ product: p, eager = false }) {
  const { add, toggleFavorite, isFavorite } = useStore();
  const [picking, setPicking] = useState(false);
  const [added, setAdded] = useState(false);
  const pickerRef = useRef(null);
  const fav = isFavorite(p.id);
  const off = discount(p);
  const multi = (p.options?.length ?? 0) > 1;
  const view = p.focal ? [...p.focal, 1] : undefined;
  const fromPrice = p.options?.some((o) => o.price) ? Math.min(...p.options.map((o) => o.price ?? p.price)) : p.price;

  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  useEffect(() => {
    if (!picking) return undefined;
    pickerRef.current?.querySelector('button:not([disabled])')?.focus();
    const onDown = (e) => { if (!pickerRef.current?.contains(e.target)) setPicking(false); };
    const onKey = (e) => { if (e.key === 'Escape') setPicking(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [picking]);

  const quickAdd = () => {
    if (multi) { setPicking(true); return; }
    add(p.id, p.options?.[0]?.label, 1);
    setAdded(true);
  };

  const pick = (label) => {
    add(p.id, label, 1);
    setPicking(false);
    setAdded(true);
  };

  return (
    <article className="card">
      <div className="card__media">
        <Link to={`/produit/${p.id}`} className="card__image" tabIndex={-1} aria-hidden="true">
          <img
            src={img(p.photo, 400, 400, view)}
            srcSet={srcSet(p.photo, 400, 1, view)}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        </Link>
        <div className="card__badges">
          {off > 0 && <span className="badge badge--sale">-{off}%</span>}
          {p.isNew && <span className="badge">Nouveau</span>}
          {p.badge && !off && <span className="badge badge--soft">{p.badge}</span>}
        </div>

        {picking && (
          <div className="card__picker" ref={pickerRef} role="dialog" aria-label={`Choisir ${p.optionName?.toLowerCase()}`}>
            <div className="card__picker-head">
              <span>{p.optionName}</span>
              <button type="button" onClick={() => setPicking(false)} aria-label="Fermer"><Icon name="close" size={18} /></button>
            </div>
            <div className="card__picker-opts">
              {p.options.map((o) => (
                <button key={o.label} type="button" disabled={o.soldOut} onClick={() => pick(o.label)}>
                  {o.label}
                  {o.price && <small>{price(o.price)}</small>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card__price-row">
        <strong className={off ? 'is-sale' : undefined}>
          {multi && p.options.some((o) => o.price) && <span className="card__from">dès </span>}
          {price(fromPrice)}
        </strong>
        {p.oldPrice && <s>{price(p.oldPrice)}</s>}
        <button
          type="button"
          className="card__fav"
          data-on={fav}
          onClick={() => toggleFavorite(p.id)}
          aria-pressed={fav}
          aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`}
        >
          <Icon name="heart" size={21} filled={fav} />
        </button>
      </div>
      <span className="card__line">{p.line}</span>
      <Link to={`/produit/${p.id}`} className="card__name">{p.name}</Link>
      <button type="button" className="card__buy" data-added={added} onClick={quickAdd}>
        {added ? <><Icon name="check" size={15} stroke={2.2} /> Ajouté</> : 'Ajouter au panier'}
      </button>
    </article>
  );
}
