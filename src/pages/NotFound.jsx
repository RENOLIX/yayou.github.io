import { Link } from 'react-router-dom';
import usePageTitle from '../lib/usePageTitle';
import { asset } from '../lib/utils';

export default function NotFound() {
  usePageTitle('Page introuvable');
  return (
    <div className="empty empty--page notfound">
      <img src={asset('brand/logo-round.png')} alt="" width="140" height="140" />
      <p className="empty__title">Cette page s’est perdue dans la neige</p>
      <p>Le lien est peut-être ancien, ou l’article n’est plus en ligne.</p>
      <Link to="/" className="btn btn--dark">Retour à l’accueil</Link>
    </div>
  );
}
