import { Link, useNavigate } from 'react-router-dom';
import { SHOP } from '../config';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { img, price } from '../lib/utils';
import Drawer from './Drawer';
import Icon from './Icon';
import QtyStepper from './QtyStepper';

export function FreeShippingBar({ subtotal }) {
  if (!SHOP.freeShippingFrom) return null;
  const left = SHOP.freeShippingFrom - subtotal;
  const pct = Math.min(100, (subtotal / SHOP.freeShippingFrom) * 100);
  return (
    <div className="ship-bar">
      <p>{left > 0 ? <>Plus que <strong>{price(left)}</strong> pour la livraison offerte</> : <>Livraison offerte</>}</p>
      <div className="ship-bar__track"><span style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export default function CartDrawer() {
  const { panel, closePanel, items, count, subtotal, setQty, remove } = useStore();
  const open = panel === 'cart';
  const navigate = useNavigate();

  const inCart = new Set(items.map((i) => i.id));
  // suggest shoes when the cart holds clothes, and clothes when it holds only shoes
  const shoesOnly = items.length > 0 && items.every((i) => i.product.category === 'chaussures');
  const upsell = PRODUCTS.filter((p) => (shoesOnly ? p.category !== 'chaussures' : p.category === 'chaussures') && !inCart.has(p.id)).slice(0, 3);

  return (
    <Drawer open={open} side="right" onClose={closePanel} label="Panier" className="cart-drawer">
      <div className="cart-drawer__head">
        <h2>Mon panier <span>({count})</span></h2>
        <button type="button" className="icon-btn" onClick={closePanel} aria-label="Fermer le panier">
          <Icon name="close" size={26} />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="cart-empty">
          <span className="cart-empty__icon"><Icon name="bag" size={34} stroke={1.2} /></span>
          <p className="cart-empty__title">Votre panier est vide</p>
          <p>Il n’attend que vos coups de cœur.</p>
          <div className="cart-empty__links">
            <Link to="/boutique/hiver" onClick={closePanel} className="btn btn--dark">Collection hiver</Link>
            <Link to="/boutique/chaussures" onClick={closePanel} className="btn btn--line">Chaussures</Link>
          </div>
        </div>
      ) : (
        <>
          <FreeShippingBar subtotal={subtotal} />
          <ul className="cart-lines">
            {items.map((it) => (
              <li key={it.key} className="cart-line">
                <Link to={`/produit/${it.id}`} onClick={closePanel} className="cart-line__img">
                  <img src={img(it.product.photo, 180, 220, it.product.focal ? [...it.product.focal, 1] : undefined)} alt="" />
                </Link>
                <div className="cart-line__body">
                  <span className="cart-line__line">{it.product.line}</span>
                  <Link to={`/produit/${it.id}`} onClick={closePanel} className="cart-line__name">{it.product.name}</Link>
                  {it.option && <span className="cart-line__opt">{it.product.optionName} : {it.option}</span>}
                  <div className="cart-line__foot">
                    <QtyStepper value={it.qty} onChange={(v) => setQty(it.key, v)} min={0} size="sm" />
                    <strong>{price(it.total)}</strong>
                  </div>
                </div>
                <button type="button" className="cart-line__remove" onClick={() => remove(it.key)} aria-label={`Retirer ${it.product.name}`}>
                  <Icon name="trash" size={18} />
                </button>
              </li>
            ))}
          </ul>

          {upsell.length > 0 && (
            <div className="cart-upsell">
              <p>{shoesOnly ? 'La tenue qui va avec ?' : 'Les chaussures qui vont avec ?'}</p>
              <div className="cart-upsell__row">
                {upsell.map((p) => (
                  <div key={p.id} className="cart-upsell__item">
                    <Link to={`/produit/${p.id}`} onClick={closePanel}><img src={img(p.photo, 140)} alt="" loading="lazy" /></Link>
                    <span>{p.name.split(',')[0]}</span>
                    <Link to={`/produit/${p.id}`} onClick={closePanel} className="cart-upsell__price" aria-label={`Choisir la taille : ${p.name}`}>
                      {price(p.price)}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="cart-drawer__foot">
            <div className="cart-total">
              <span>Sous-total</span>
              <strong>{price(subtotal)}</strong>
            </div>
            <p className="cart-note"><Icon name="cash" size={18} /> Livraison calculée à l’étape suivante. Vous payez à la livraison.</p>
            <button type="button" className="btn btn--dark btn--block btn--lg" onClick={() => { closePanel(); navigate('/commande'); }}>
              Commander
            </button>
            <button type="button" className="btn-text" onClick={closePanel}>Continuer mes achats</button>
          </div>
        </>
      )}
    </Drawer>
  );
}
