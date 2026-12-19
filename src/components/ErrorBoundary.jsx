import { Component } from 'react';

/* Filet de sécurité : si une page plante (fiche mal remplie, donnée inattendue…),
   on affiche un message et un retour à l'accueil au lieu d'une page blanche. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev) {
    // on change de page : on retente l'affichage
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="empty empty--page" role="alert">
        <p className="empty__title">Cette page n’a pas pu s’afficher</p>
        <p>Réessayez dans un instant, ou retrouvez tous nos articles dans la boutique.</p>
        <p className="empty__actions">
          <a className="btn btn--dark" href="#/">Retour à l’accueil</a>
          <a className="btn btn--line" href="#/boutique/tout">Voir la boutique</a>
        </p>
      </div>
    );
  }
}
