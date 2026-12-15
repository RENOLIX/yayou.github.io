import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchProducts } from '../data/products';
import { useStore } from '../context/StoreContext';
import { img, price } from '../lib/utils';
import Drawer from './Drawer';
import Icon from './Icon';

const POPULAR = ['Robe', 'Doudoune', 'Pull', 'Bottines', 'Body', 'Parfum enfant'];

export default function SearchOverlay() {
  const { panel, closePanel } = useStore();
  const open = panel === 'search';
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const results = searchProducts(q);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    closePanel();
    navigate(`/recherche?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <Drawer open={open} side="top" onClose={closePanel} label="Recherche" className="search-sheet">
      <div className="search-sheet__inner">
        <form className="search-sheet__form" onSubmit={submit} role="search">
          <Icon name="search" size={24} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Que cherchez-vous ?"
            aria-label="Rechercher un produit"
          />
          {q && <button type="button" className="btn-text" onClick={() => setQ('')}>Effacer</button>}
          <button type="button" className="icon-btn" onClick={closePanel} aria-label="Fermer la recherche"><Icon name="close" size={24} /></button>
        </form>

        {!q.trim() ? (
          <div className="search-sheet__popular">
            <p>Recherches populaires</p>
            <div>
              {POPULAR.map((t) => <button key={t} type="button" className="chip" onClick={() => setQ(t)}>{t}</button>)}
            </div>
          </div>
        ) : results.length === 0 ? (
          <p className="search-sheet__none">Aucun produit pour « {q} ». Essayez « robe » ou « parfum ».</p>
        ) : (
          <>
            <ul className="search-sheet__results">
              {results.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link to={`/produit/${p.id}`} onClick={closePanel}>
                    <img src={img(p.photo, 120, 140)} alt="" />
                    <span><small>{p.line}</small>{p.name}<strong>{price(p.price)}</strong></span>
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn--line" onClick={submit}>
              Voir les {results.length} résultat{results.length > 1 ? 's' : ''} <Icon name="arrowRight" size={16} />
            </button>
          </>
        )}
      </div>
    </Drawer>
  );
}
