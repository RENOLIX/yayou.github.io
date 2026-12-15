import { Link } from 'react-router-dom';
import { SHOP } from '../config';
import { CATEGORIES } from '../data/products';
import { asset } from '../lib/utils';
import Icon from './Icon';

export function Reassurance() {
  return (
    <section className="promise" aria-label="Nos engagements">
      <div className="promise__item">
        <Icon name="cash" size={30} stroke={1.3} />
        <p><strong>Paiement à la livraison</strong>Vous payez en espèces à la réception du colis.</p>
      </div>
      <div className="promise__item">
        <Icon name="truck" size={30} stroke={1.3} />
        <p><strong>À domicile ou au bureau</strong>Livraison partout en Algérie, au choix.</p>
      </div>
      <div className="promise__item">
        <Icon name="gift" size={30} stroke={1.3} />
        <p><strong>Commande en 2 minutes</strong>Sans compte : un nom, un téléphone, une adresse.</p>
      </div>
    </section>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <img src={asset('brand/logo-round.png')} alt="Yayou Kids" width="120" height="120" loading="lazy" />
          <p>Vêtements pour enfants de 0 à 12 ans et parfums pour toute la famille.</p>
          <div className="footer__social">
            {SHOP.instagram && <a href={SHOP.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>}
            {SHOP.facebook && <a href={SHOP.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" /></a>}
          </div>
        </div>
        <nav className="footer__col" aria-label="Boutique">
          <p>Boutique</p>
          {CATEGORIES.map((c) => <Link key={c.slug} to={`/boutique/${c.slug}`}>{c.title}</Link>)}
        </nav>
        <nav className="footer__col" aria-label="Aide">
          <p>Aide</p>
          <Link to="/livraison">Livraison & paiement</Link>
          <Link to="/compte">Suivre ma commande</Link>
          <Link to="/favoris">Mes favoris</Link>
          <Link to="/livraison#tailles">Guide des tailles</Link>
        </nav>
        {(SHOP.phone || SHOP.whatsapp || SHOP.email) && (
          <div className="footer__col">
            <p>Contact</p>
            {SHOP.phone && <a href={`tel:${SHOP.phone.replace(/\s/g, '')}`}><Icon name="phone" size={18} /> {SHOP.phone}</a>}
            {SHOP.whatsapp && <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer"><Icon name="chat" size={18} /> WhatsApp</a>}
            {SHOP.email && <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>}
          </div>
        )}
      </div>
      <div className="footer__legal">
        <span>© {year} Yayou Kids</span>
        <a href="https://sitemagique.com" target="_blank" rel="noopener" className="footer__credit">
          Developed by <strong>SITEMAGIQUE</strong>
        </a>
      </div>
    </footer>
  );
}
