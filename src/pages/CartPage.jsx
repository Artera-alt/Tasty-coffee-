import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Heart, Plus, Minus, Gift, Truck } from 'lucide-react';
import { getImageUrl } from '../Api';
import { useStore } from '../StoreContext';

const WAREHOUSES = [
  { value: 'moscow', label: 'Москва' },
  { value: 'saint-petersburg', label: 'Санкт-Петербург' },
  { value: 'sochi', label: 'Сочи' },
];

const GIFTS = [
  { id: 'gift-drip', name: 'Дрип-пакет Эфиопия Иргачефф (1 шт.)', note: 'Подарок при заказе от 1 500 ₽' },
  { id: 'gift-choco', name: 'Молочный шоколад с кофейными зёрнами (30 г)', note: 'Подарок при заказе от 1 500 ₽' },
  { id: 'gift-sticker', name: 'Набор фирменных стикеров Tasty Coffee', note: 'Бесплатный сувенир к заказу' },
];

export default function CartPage({ onProceedCheckout }) {
  const {
    cart,
    favorites,
    updateCartItem,
    removeFromCart,
    clearCart,
    toggleSelectItem,
    toggleSelectAll,
    toggleFavorite,
  } = useStore();

  const navigate = useNavigate();
  const [deliverySplit, setDeliverySplit] = useState('together');
  const [selectedGift, setSelectedGift] = useState(GIFTS[0].id);
  const [agreed, setAgreed] = useState(true);

  if (cart.length === 0) {
    return (
      <div className="container page-content">
        <h1>КОРЗИНА</h1>
        <div className="empty-state-block">
          <p className="empty-title">В вашей корзине нет товаров</p>
          <p className="empty-sub">Перейдите в каталог, чтобы выбрать свежеобжаренный кофе.</p>
          <Link to="/" className="btn-dark">Перейти в каталог</Link>
        </div>
      </div>
    );
  }

  const allSelected = cart.every((item) => item.selected);
  const selectedItems = cart.filter((item) => item.selected);

  const summary = selectedItems.reduce(
    (acc, item) => {
      const variant = item.product.variants.find((v) => v.id === item.variantId) || item.product.variants[0];
      const price = variant?.price || 0;
      const oldPrice = variant?.old_price || price;
      acc.subtotal += price * item.quantity;
      acc.oldTotal += oldPrice * item.quantity;
      acc.count += item.quantity;
      return acc;
    },
    { subtotal: 0, oldTotal: 0, count: 0 }
  );

  const discountAmount = Math.max(0, summary.oldTotal - summary.subtotal);
  const baseDelivery = summary.subtotal === 0 ? 0 : summary.subtotal >= 3000 ? 0 : 350;
  const deliveryCost = deliverySplit === 'parts' && baseDelivery > 0 ? baseDelivery + 200 : baseDelivery;
  const totalPayable = summary.subtotal + deliveryCost;
  const canCheckout = selectedItems.length > 0 && agreed;

  const handleCheckoutClick = () => {
    if (!canCheckout) return;
    onProceedCheckout({
      deliverySplit,
      selectedGift: GIFTS.find((g) => g.id === selectedGift),
      deliveryCost,
    });
    navigate('/checkout');
  };
   return (
    <div className="container page-content">
      <div className="cart-header">
        <h1>КОРЗИНА</h1>
        <button type="button" className="text-danger-btn" onClick={clearCart}>Очистить корзину</button>
      </div>

      <div className="cart-layout">
        <div className="cart-items-col">
          <div className="cart-select-bar">
            <label className="checkbox-row">
              <input type="checkbox" checked={allSelected} onChange={(e) => toggleSelectAll(e.target.checked)} />
              <span>Выбрать все ({cart.length})</span>
            </label>
          </div>

          <div className="cart-list">
            {cart.map((item) => {
              const variants = item.product.variants || [];
              const variant = variants.find((v) => v.id === item.variantId) || variants[0];
              const maxStock = variant?.stock_by_warehouse?.[item.warehouse] ?? 0;
              const isFav = favorites.includes(item.productId);

              return (
                <div key={item.key} className="cart-item-card">
                  <input type="checkbox" className="item-check" checked={item.selected} onChange={() => toggleSelectItem(item.key)} />
                  <img src={getImageUrl(item.product.image)} alt={item.product.name} className="cart-item-img" />

                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <h3>{item.product.name}</h3>
                      <div className="cart-item-actions">
                        <button type="button" className={`icon-action ${isFav ? 'active' : ''}`} onClick={() => toggleFavorite(item.productId)}>
                          <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                        <button type="button" className="icon-action" onClick={() => removeFromCart(item.key)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-controls">
                      <select value={item.variantId} onChange={(e) => updateCartItem(item.key, { variantId: Number(e.target.value) })}>
                        {variants.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.units ? `${v.units} шт` : `${v.weight} г`} — {v.price} ₽
                          </option>
                        ))}
                      </select>

                      {item.product.grinds?.length > 0 && (
                        <select value={item.grind || ''} onChange={(e) => updateCartItem(item.key, { grind: e.target.value })}>
                          {item.product.grinds.map((g) => (
                            <option key={g} value={g}>Помол: {g}</option>
                          ))}
                        </select>
                      )}

                      <select value={item.warehouse} onChange={(e) => updateCartItem(item.key, { warehouse: e.target.value })}>
                        {WAREHOUSES.map((w) => (
                          <option key={w.value} value={w.value}>Склад: {w.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="cart-item-bottom">
                      <div className="qty-control">
                        <button type="button" disabled={item.quantity <= 1} onClick={() => updateCartItem(item.key, { quantity: item.quantity - 1 })}>
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" disabled={item.quantity >= maxStock} onClick={() => updateCartItem(item.key, { quantity: item.quantity + 1 })}>
                          <Plus size={14} />
                        </button>
                      </div>

                      <span className="stock-hint">Остаток: {maxStock} шт.</span>

                      <div className="cart-item-price">
                        <strong>{(variant?.price || 0) * item.quantity} ₽</strong>
                        {variant?.old_price && <span className="old-price">{variant.old_price * item.quantity} ₽</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
           <div className="gift-box">
            <div className="gift-header">
              <Gift size={20} />
              <div>
                <strong>Ваш подарок к заказу</strong>
                <p>Вы можете выбрать или заменить подарочный товар</p>
              </div>
            </div>
            <div className="gift-options">
              {GIFTS.map((gift) => (
                <label key={gift.id} className={`gift-card ${selectedGift === gift.id ? 'active' : ''}`}>
                  <input type="radio" name="gift" checked={selectedGift === gift.id} onChange={() => setSelectedGift(gift.id)} />
                  <div>
                    <div className="gift-name">{gift.name}</div>
                    <div className="gift-note">{gift.note}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="summary-card">
          <h3>Ваш заказ</h3>

          <div className="delivery-mode-box">
            <div className="mode-title">
              <Truck size={16} />
              <span>Режим отправки</span>
            </div>
            <label className="radio-row">
              <input type="radio" name="split" checked={deliverySplit === 'together'} onChange={() => setDeliverySplit('together')} />
              <span>Одним заказом (отправка завтра)</span>
            </label>
            <label className="radio-row">
              <input type="radio" name="split" checked={deliverySplit === 'parts'} onChange={() => setDeliverySplit('parts')} />
              <span>Частями по мере готовности (+200 ₽)</span>
            </label>
          </div>

          <div className="summary-rows">
            <div className="sum-row">
              <span>Выбрано товаров ({summary.count} шт.)</span>
              <span>{summary.oldTotal} ₽</span>
            </div>
            {discountAmount > 0 && (
              <div className="sum-row discount">
                <span>Скидка за объём / акцию</span>
                <span>−{discountAmount} ₽</span>
              </div>
            )}
            <div className="sum-row">
              <span>Доставка</span>
              <span>{deliveryCost === 0 ? 'Бесплатно' : `${deliveryCost} ₽`}</span>
            </div>
            <div className="sum-row total">
              <span>Итого к оплате</span>
              <span>{totalPayable} ₽</span>
            </div>
          </div>

          <label className="checkbox-row agree-row">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>Согласен с условиями оферты и правилами доставки</span>
          </label>

          <button type="button" className="btn-dark full-width" disabled={!canCheckout} onClick={handleCheckoutClick}>
            Перейти к оформлению
          </button>
        </aside>
      </div>
    </div>
  );
}