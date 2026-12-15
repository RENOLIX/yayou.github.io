import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import ProductCard from '../components/ProductCard';
import { SHIPPING_ZONES } from '../config';
import { productById } from '../data/products';
import { WILAYAS } from '../data/wilayas';
import { useStore } from '../context/StoreContext';
import usePageTitle from '../lib/usePageTitle';
import { price } from '../lib/utils';

export function Favorites() {
  usePageTitle('Mes favoris');
  const { favorites } = useStore();
  const list = favorites.map(productById).filter(Boolean);
  return (
    <div className="page">
      <h1>Mes favoris</h1>
      {list.length ? (
        <div className="grid grid--shop">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="empty">
          <span className="empty__icon"><Icon name="heart" size={32} stroke={1.2} /></span>
          <p className="empty__title">Aucun favori pour l’instant</p>
          <p>Touchez le cœur d’un article pour le retrouver ici.</p>
          <Link to="/boutique/tout" className="btn btn--dark">Parcourir la boutique</Link>
        </div>
      )}
    </div>
  );
}

export function Account() {
  usePageTitle('Mes commandes');
  const { orders } = useStore();
  return (
    <div className="page page--narrow">
      <h1>Mes commandes</h1>
      <p className="page__lead">Les commandes passées depuis ce téléphone ou cet ordinateur.</p>
      {orders.length ? (
        <ul className="orders">
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/commande/confirmee/${o.id}`}>
                <span><strong>{o.id}</strong><small>{new Date(o.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · {o.items.reduce((s, i) => s + i.qty, 0)} article(s)</small></span>
                <span className="orders__status">{o.status}</span>
                <strong>{price(o.total)}</strong>
                <Icon name="chevronRight" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <span className="empty__icon"><Icon name="bag" size={32} stroke={1.2} /></span>
          <p className="empty__title">Pas encore de commande</p>
          <p>Vos commandes apparaîtront ici après validation.</p>
          <Link to="/boutique/hiver" className="btn btn--dark">Voir la collection d’hiver</Link>
        </div>
      )}
    </div>
  );
}

const AGE_TABLE = [
  ['2 ans', '86 – 92'], ['3 ans', '92 – 98'], ['4 ans', '98 – 104'], ['6 ans', '110 – 116'],
  ['8 ans', '122 – 128'], ['10 ans', '134 – 140'], ['12 ans', '146 – 152'],
];

export function Delivery() {
  usePageTitle('Livraison & paiement');
  const zoneNames = (z) => WILAYAS.filter((w) => w.zone === z).map((w) => w.name).join(', ');
  return (
    <div className="page page--narrow prose">
      <h1>Livraison & paiement</h1>
      <p className="page__lead">Vous commandez en ligne, nous vous appelons pour confirmer, et vous payez en espèces à la réception du colis.</p>

      <h2>Paiement à la livraison</h2>
      <p>Aucun paiement en ligne. Le montant total (articles et livraison) est réglé en dinars au livreur, à domicile ou au bureau du transporteur.</p>

      <h2>Tarifs et délais</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Zone</th><th>À domicile</th><th>Au bureau</th><th>Délai</th></tr></thead>
          <tbody>
            {Object.entries(SHIPPING_ZONES).map(([z, v]) => (
              <tr key={z}>
                <td><strong>Zone {z}</strong><small>{zoneNames(z)}</small></td>
                <td>{price(v.home)}</td><td>{price(v.desk)}</td><td>{v.delay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="tailles">Guide des tailles</h2>
      <p>Nos tailles suivent l’âge de l’enfant. En cas de doute entre deux tailles, prenez la plus grande.</p>
      <div className="table-wrap">
        <table className="table table--compact">
          <thead><tr><th>Âge</th><th>Taille de l’enfant (cm)</th></tr></thead>
          <tbody>{AGE_TABLE.map(([a, c]) => <tr key={a}><td>{a}</td><td>{c}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
