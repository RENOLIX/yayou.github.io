import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { SHOP } from '../config';
import { useStore } from '../context/StoreContext';
import usePageTitle from '../lib/usePageTitle';
import { price } from '../lib/utils';
import NotFound from './NotFound';

function whatsappText(o) {
  const lines = [
    `Nouvelle commande ${o.id}`,
    '',
    ...o.items.map((i) => `• ${i.qty} × ${i.name}${i.option ? ` (${i.option})` : ''} = ${price(i.total)}`),
    '',
    `Sous-total : ${price(o.subtotal)}`,
    `Livraison (${o.delivery}) : ${price(o.shipping)}`,
    `Total : ${price(o.total)}`,
    '',
    `Nom : ${o.customer.name}`,
    `Tél : ${o.customer.phone}`,
    `Wilaya : ${o.customer.wilaya}`,
    `Commune : ${o.customer.commune}`,
    o.customer.address && `Adresse : ${o.customer.address}`,
    o.customer.note && `Remarque : ${o.customer.note}`,
  ].filter((l) => l !== false && l !== undefined);
  return encodeURIComponent(lines.join('\n'));
}

export default function OrderConfirmed() {
  const { id } = useParams();
  const { orders } = useStore();
  const o = orders.find((x) => x.id === id);
  usePageTitle('Commande confirmée');
  if (!o) return <NotFound />;

  return (
    <div className="confirm">
      <div className="confirm__badge"><Icon name="check" size={34} stroke={2} /></div>
      <h1>Merci {o.customer.name.split(' ')[0]}, votre commande est enregistrée</h1>
      <p className="confirm__lead">
        Numéro de commande <strong>{o.id}</strong>. Nous vous appelons au <strong>{o.customer.phone}</strong> pour la confirmer avant l’expédition.
      </p>

      {SHOP.whatsapp && (
        <a className="btn btn--dark btn--lg" href={`https://wa.me/${SHOP.whatsapp}?text=${whatsappText(o)}`} target="_blank" rel="noreferrer">
          <Icon name="chat" size={20} /> Envoyer ma commande sur WhatsApp
        </a>
      )}

      <div className="confirm__card">
        <div className="confirm__cols">
          <div>
            <h2>Livraison</h2>
            <p>{o.delivery}<br />{o.customer.commune}, {o.customer.wilaya}{o.customer.address && <><br />{o.customer.address}</>}</p>
          </div>
          <div>
            <h2>Paiement</h2>
            <p>À la livraison, en espèces<br /><strong>{price(o.total)}</strong></p>
          </div>
        </div>
        <ul className="confirm__items">
          {o.items.map((i) => (
            <li key={`${i.id}-${i.option}`}>
              <span>{i.qty} × {i.name}{i.option && <small>{i.option}</small>}</span>
              <strong>{price(i.total)}</strong>
            </li>
          ))}
          <li><span>Livraison</span><strong>{price(o.shipping)}</strong></li>
          <li className="confirm__total"><span>Total</span><strong>{price(o.total)}</strong></li>
        </ul>
      </div>

      <ol className="confirm__steps">
        <li><strong>Appel de confirmation</strong>Nous vérifions avec vous les tailles et l’adresse.</li>
        <li><strong>Expédition</strong>Votre colis part chez le transporteur.</li>
        <li><strong>Livraison & paiement</strong>Vous payez en espèces à la réception.</li>
      </ol>

      <Link to="/" className="btn btn--line">Continuer mes achats</Link>
    </div>
  );
}
