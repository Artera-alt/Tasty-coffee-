import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, Heart, BarChart2 } from 'lucide-react';
import { useStore } from '../StoreContext';

export default function Header({ searchQuery, onSearchChange }) {
  const { totalCartCount, favorites, compare } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchInput = (e) => {
    const val = e.target.value;
    onSearchChange(val);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-logo" onClick={() => onSearchChange('')}>
          <span className="logo-badge">TC</span>
          <span className="logo-text">TASTY COFFEE</span>
        </Link>

        <div className="header-search">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Поиск по названию или описанию кофе..."
            value={searchQuery}
            onChange={handleSearchInput}
          />
          {searchQuery && (
            <button type="button" className="clear-search-btn" onClick={() => onSearchChange('')}>
              ×
            </button>
          )}
        </div>

        <nav className="header-actions">
          <Link to="/" className="nav-link">Каталог</Link>
          <div className="header-counters">
            <span className="counter-pill" title="В сравнении">
              <BarChart2 size={18} />
              <span>{compare.length}</span>
            </span>
            <span className="counter-pill" title="В избранном">
              <Heart size={18} />
              <span>{favorites.length}</span>
            </span>
            <Link to="/cart" className="cart-btn">
              <ShoppingBag size={18} />
              <span>Корзина</span>
              <span className="cart-badge">{totalCartCount}</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}