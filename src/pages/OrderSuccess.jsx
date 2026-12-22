import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export default function OrderSuccess() {
  const location = useLocation();
  const orderNumber = location.state?.orderNumber || '48291';

  return (
    <div className="container page-content">
      <div className="empty-state-block">
        <CheckCircle2 size={48} strokeWidth={1.6} />
        <h1>СПАСИБО ЗА ЗАКАЗ!</h1>
        <p className="empty-title">Заказ №{orderNumber} успешно оформлен.</p>
        <p className="empty-sub">
          Мы уже передали его в обжарочный цех. Наш менеджер свяжется с вами в ближайшее время для подтверждения деталей доставки.
        </p>
        <Link to="/" className="btn-dark">
          Перейти в каталог
        </Link>
      </div>
    </div>
  );
}