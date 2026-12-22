import { useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './StoreContext';
import Header from './Components/Header';
import Footer from './Components/Footer';
import Catalog from './pages/Catalog';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [checkoutMeta, setCheckoutMeta] = useState(null);

  return (
    <StoreProvider>
      <HashRouter>
        <div className="app-shell">
          <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
          <div className="app-body">
            <Routes>
              <Route path="/" element={<Catalog searchQuery={searchQuery} />} />
              <Route
                path="/cart"
                element={<CartPage onProceedCheckout={setCheckoutMeta} />}
              />
              <Route
                path="/checkout"
                element={<Checkout checkoutMeta={checkoutMeta} />}
              />
              <Route path="/order-success" element={<OrderSuccess />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </HashRouter>
    </StoreProvider>
  );
}