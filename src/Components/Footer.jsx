import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="logo-text light">TASTY COFFEE</div>
          <p className="footer-note">Свежая обжарка кофе под заказ. Доставка по всей России.</p>
        </div>
        <div className="footer-links">
          <Link to="/">Каталог кофе</Link>
          <Link to="/cart">Корзина</Link>
        </div>
        <div className="footer-copy">© 2026 Tasty Coffee Shop · Учебный проект</div>
      </div>
    </footer>
  );
}