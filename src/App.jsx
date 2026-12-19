import { useEffect } from 'react';
import { startLive, useLive } from './data/live';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import CartDrawer from './components/CartDrawer';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import Header from './components/Header';
import MenuDrawer from './components/MenuDrawer';
import SearchOverlay from './components/SearchOverlay';
import { useStore } from './context/StoreContext';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import OrderConfirmed from './pages/OrderConfirmed';
import { Account, Delivery, Favorites } from './pages/Pages';
import Product from './pages/Product';
import Shop from './pages/Shop';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  const { closePanel } = useStore();
  useEffect(() => {
    closePanel();
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);
  return null;
}

function StoreLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#contenu" className="skip-link">Aller au contenu</a>
      <Header />
      <main id="contenu" className={pathname === '/' ? 'main main--home' : 'main'}>
        <ErrorBoundary resetKey={pathname}><Outlet /></ErrorBoundary>
      </main>
      <Footer />
      <MenuDrawer />
      <SearchOverlay />
    </>
  );
}

export default function App() {
  useLive();
  useEffect(() => { startLive(); }, []);
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="boutique/:slug" element={<Shop />} />
          <Route path="boutique" element={<Shop />} />
          <Route path="recherche" element={<Shop search />} />
          <Route path="produit/:id" element={<Product />} />
          <Route path="favoris" element={<Favorites />} />
          <Route path="compte" element={<Account />} />
          <Route path="livraison" element={<Delivery />} />
          <Route path="commande/confirmee/:id" element={<OrderConfirmed />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="commande" element={<Checkout />} />
      </Routes>
      <CartDrawer />
    </>
  );
}
