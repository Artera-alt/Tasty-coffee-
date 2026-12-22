import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../StoreContext';

const PROMO_CODES = {
  COFFEE10: { type: 'percent', value: 10 },
  TASTY300: { type: 'fixed', value: 300 },
};

export default function Checkout({ checkoutMeta }) {
  const { cart, removeOrderedItems } = useStore();
  const navigate = useNavigate();

  const selectedItems = cart.filter((item) => item.selected);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    orderComment: '',
    city: '',
    streetHouse: '',
    apartment: '',
    intercom: '',
    entrance: '',
    floor: '',
    courierComment: '',
    deliveryMethod: 'courier',
    paymentMethod: 'card',
    agree: false,
  });

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMessage, setPromoMessage] = useState('');
  const [errors, setErrors] = useState({});

  if (selectedItems.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const subtotal = selectedItems.reduce((sum, item) => {
    const v = item.product.variants.find((x) => x.id === item.variantId) || item.product.variants[0];
    return sum + (v?.price || 0) * item.quantity;
  }, 0);

  const deliveryFee =
    form.deliveryMethod === 'pickup'
      ? 0
      : checkoutMeta?.deliveryCost ?? (subtotal >= 3000 ? 0 : 350);

  const promoDiscount = appliedPromo
    ? appliedPromo.type === 'percent'
      ? Math.round((subtotal * appliedPromo.value) / 100)
      : Math.min(subtotal, appliedPromo.value)
    : 0;

  const finalTotal = Math.max(0, subtotal + deliveryFee - promoDiscount);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoMessage('Введите промокод (COFFEE10 или TASTY300)');
      return;
    }
    if (PROMO_CODES[code]) {
      setAppliedPromo({ code, ...PROMO_CODES[code] });
      setPromoMessage(`Промокод ${code} применён!`);
    } else {
      setAppliedPromo(null);
      setPromoMessage('Промокод не найден. Попробуйте COFFEE10 или TASTY300');
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'Укажите имя';
    if (!form.lastName.trim()) nextErrors.lastName = 'Укажите фамилию';
    if (form.phone.replace(/\D/g, '').length < 10) nextErrors.phone = 'Введите корректный телефон';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Введите корректный email';
    if (!form.city.trim()) nextErrors.city = 'Укажите город';
    if (!form.streetHouse.trim()) nextErrors.streetHouse = 'Укажите улицу и дом';
    if (!form.agree) nextErrors.agree = 'Подтвердите согласие с условиями';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    removeOrderedItems();
    navigate('/order-success', {
      state: { orderNumber: Math.floor(10000 + Math.random() * 90000) },
    });
  };

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };
   return (
    <div className="container page-content">
      <h1>ОФОРМЛЕНИЕ ЗАКАЗА</h1>

      <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
        <div className="checkout-forms">
          <section className="form-section">
            <h3>Получатель и контактные данные</h3>
            <div className="form-grid-2">
              <div className="field">
                <label>Имя *</label>
                <input type="text" value={form.firstName} onChange={(e) => setField('firstName', e.target.value)} />
                {errors.firstName && <span className="err-text">{errors.firstName}</span>}
              </div>
              <div className="field">
                <label>Фамилия *</label>
                <input type="text" value={form.lastName} onChange={(e) => setField('lastName', e.target.value)} />
                {errors.lastName && <span className="err-text">{errors.lastName}</span>}
              </div>
              <div className="field">
                <label>Телефон *</label>
                <input type="tel" placeholder="+7 (999) 000-00-00" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
                {errors.phone && <span className="err-text">{errors.phone}</span>}
              </div>
              <div className="field">
                <label>Электронная почта *</label>
                <input type="email" placeholder="name@example.ru" value={form.email} onChange={(e) => setField('email', e.target.value)} />
                {errors.email && <span className="err-text">{errors.email}</span>}
              </div>
            </div>
            <div className="field">
              <label>Комментарий к заказу</label>
              <textarea rows={2} value={form.orderComment} onChange={(e) => setField('orderComment', e.target.value)} />
            </div>
          </section>

          <section className="form-section">
            <h3>Адрес доставки</h3>
            <div className="form-grid-2">
              <div className="field">
                <label>Город *</label>
                <input type="text" value={form.city} onChange={(e) => setField('city', e.target.value)} />
                {errors.city && <span className="err-text">{errors.city}</span>}
              </div>
              <div className="field">
                <label>Улица и дом *</label>
                <input type="text" value={form.streetHouse} onChange={(e) => setField('streetHouse', e.target.value)} />
                {errors.streetHouse && <span className="err-text">{errors.streetHouse}</span>}
              </div>
            </div>
            <div className="form-grid-4">
              <div className="field">
                <label>Кв. / офис</label>
                <input type="text" value={form.apartment} onChange={(e) => setField('apartment', e.target.value)} />
              </div>
              <div className="field">
                <label>Домофон</label>
                <input type="text" value={form.intercom} onChange={(e) => setField('intercom', e.target.value)} />
              </div>
              <div className="field">
                <label>Подъезд</label>
                <input type="text" value={form.entrance} onChange={(e) => setField('entrance', e.target.value)} />
              </div>
              <div className="field">
                <label>Этаж</label>
                <input type="text" value={form.floor} onChange={(e) => setField('floor', e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>Комментарий курьеру</label>
              <input type="text" value={form.courierComment} onChange={(e) => setField('courierComment', e.target.value)} />
            </div>
          </section>
           <section className="form-section">
            <h3>Способ доставки</h3>
            <label className="radio-card">
              <input type="radio" name="deliveryMethod" checked={form.deliveryMethod === 'courier'} onChange={() => setField('deliveryMethod', 'courier')} />
              <div>
                <strong>Курьером до двери</strong>
                <p>Доставка за 1–3 рабочих дня. Бесплатно от 3 000 ₽</p>
              </div>
            </label>
            <label className="radio-card">
              <input type="radio" name="deliveryMethod" checked={form.deliveryMethod === 'pickup'} onChange={() => setField('deliveryMethod', 'pickup')} />
              <div>
                <strong>Пункт выдачи заказов (СДЭК / Boxberry)</strong>
                <p>Бесплатно при любой сумме заказа</p>
              </div>
            </label>
          </section>

          <section className="form-section">
            <h3>Способ оплаты</h3>
            <label className="radio-card">
              <input type="radio" name="paymentMethod" checked={form.paymentMethod === 'card'} onChange={() => setField('paymentMethod', 'card')} />
              <div>
                <strong>Банковской картой онлайн (демо)</strong>
                <p>Мгновенное подтверждение без списания средств</p>
              </div>
            </label>
            <label className="radio-card">
              <input type="radio" name="paymentMethod" checked={form.paymentMethod === 'sbp'} onChange={() => setField('paymentMethod', 'sbp')} />
              <div>
                <strong>Система быстрых платежей (СБП)</strong>
                <p>Оплата по QR-коду</p>
              </div>
            </label>
          </section>
        </div>

        <aside className="summary-card">
          <h3>Итого по заказу</h3>

          <div className="promo-box">
            <label>Промокод (COFFEE10 или TASTY300)</label>
            <div className="promo-row">
              <input type="text" placeholder="Введите промокод" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
              <button type="button" className="btn-outline" onClick={handleApplyPromo}>Применить</button>
            </div>
            {promoMessage && <span className={`promo-msg ${appliedPromo ? 'ok' : 'err'}`}>{promoMessage}</span>}
          </div>

          <div className="summary-rows">
            <div className="sum-row">
              <span>Товары ({selectedItems.length} поз.)</span>
              <span>{subtotal} ₽</span>
            </div>
            <div className="sum-row">
              <span>Доставка</span>
              <span>{deliveryFee === 0 ? 'Бесплатно' : `${deliveryFee} ₽`}</span>
            </div>
            {promoDiscount > 0 && (
              <div className="sum-row discount">
                <span>Скидка по промокоду</span>
                <span>−{promoDiscount} ₽</span>
              </div>
            )}
            {checkoutMeta?.selectedGift && (
              <div className="sum-row">
                <span>Подарок</span>
                <span>{checkoutMeta.selectedGift.name}</span>
              </div>
            )}
            <div className="sum-row total">
              <span>К оплате</span>
              <span>{finalTotal} ₽</span>
            </div>
          </div>

          <label className="checkbox-row agree-row">
            <input type="checkbox" checked={form.agree} onChange={(e) => setField('agree', e.target.checked)} />
            <span>Я согласен с условиями оформления заказа и офертой *</span>
          </label>
          {errors.agree && <span className="err-text">{errors.agree}</span>}

          <button type="submit" className="btn-dark full-width">Подтвердить заказ</button>
        </aside>
      </form>
    </div>
  );
}