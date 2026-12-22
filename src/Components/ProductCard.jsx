import { useState, useMemo } from 'react';
import { Heart, BarChart2, Star, Plus, Minus } from 'lucide-react';
import { getImageUrl } from '../Api';
import { useStore } from '../StoreContext';

const WAREHOUSES = [
  { value: 'moscow', label: 'Москва' },
  { value: 'saint-petersburg', label: 'Санкт-Петербург' },
  { value: 'sochi', label: 'Сочи' },
];

export default function ProductCard({ product, dictionaries }) {
  const {
    cart,
    favorites,
    compare,
    addToCart,
    updateCartItem,
    removeFromCart,
    toggleFavorite,
    toggleCompare,
  } = useStore();

  const variants = product.variants || [];
  const defaultVariant = variants.find((v) => v.weight === 250) || variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState(defaultVariant?.id);
  const [selectedGrind, setSelectedGrind] = useState(
    product.grinds?.length ? product.grinds[0] : ''
  );
  const [selectedWarehouse, setSelectedWarehouse] = useState('moscow');

  const currentVariant = useMemo(
    () => variants.find((v) => v.id === selectedVariantId) || defaultVariant,
    [variants, selectedVariantId, defaultVariant]
  );

  const stock = currentVariant?.stock_by_warehouse?.[selectedWarehouse] ?? 0;
  const cartKey = `${product.id}_${currentVariant?.id}_${selectedGrind || 'none'}_${selectedWarehouse}`;
  const cartItem = cart.find((item) => item.key === cartKey);

  const isFav = favorites.includes(product.id);
  const isComp = compare.includes(product.id);

  const mapLabel = (dictKey, val) => {
    const found = dictionaries?.[dictKey]?.find((x) => String(x.value) === String(val));
    return found ? found.label : val;
  };

  const renderScale = (score = 5) => (
    <div className="scale-dots">
      {Array.from({ length: 10 }).map((_, idx) => (
        <span key={idx} className={`dot ${idx < score ? 'filled' : ''}`} />
      ))}
    </div>
  );
 return (
    <article className="product-card">
      <div className="card-top-badges">
        <div className="badges-left">
          {product.is_new && <span className="tag tag-new">Новинка</span>}
          {product.is_bestseller && <span className="tag tag-hit">Хит</span>}
          {product.is_weekly && <span className="tag tag-week">Сорт недели</span>}
          {currentVariant?.discount_percent > 0 && (
            <span className="tag tag-sale">-{currentVariant.discount_percent}%</span>
          )}
        </div>
        <div className="card-icons">
          <button type="button" className={`icon-action ${isComp ? 'active' : ''}`} onClick={() => toggleCompare(product.id)}>
            <BarChart2 size={17} />
          </button>
          <button type="button" className={`icon-action ${isFav ? 'active' : ''}`} onClick={() => toggleFavorite(product.id)}>
            <Heart size={17} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <div className="card-image-wrap">
        <img src={getImageUrl(product.image)} alt={product.name} loading="lazy" />
        {product.cupping_label && <span className="cupping-badge">Оценка {product.cupping_label}</span>}
      </div>

      <div className="card-meta">
        <span className="processing-text">Обработка: {mapLabel('processing', product.processing)}</span>
        <span className="rating-text">
          <Star size={14} fill="#1a1a1a" /> {product.rating} ({product.reviews_count})
        </span>
      </div>

      <h3 className="card-title">{product.name}</h3>
      <p className="card-desc">{product.description}</p>

      <div className="card-scales">
        <div className="scale-row">
          <span>Кислотность</span>
          {renderScale(product.acidity_score)}
        </div>
        <div className="scale-row">
          <span>Плотность</span>
          {renderScale(product.body_score)}
        </div>
      </div>

      <div className="selector-block">
        <div className="weight-pills">
          {variants.map((v) => (
            <button
              key={v.id}
              type="button"
              className={`pill-btn ${v.id === currentVariant?.id ? 'active' : ''}`}
              onClick={() => setSelectedVariantId(v.id)}
            >
              {v.units ? `${v.units} шт` : `${v.weight} г`}
            </button>
          ))}
        </div>
      </div>

      <div className="card-selects">
        {product.grinds?.length > 0 && (
          <select value={selectedGrind} onChange={(e) => setSelectedGrind(e.target.value)}>
            {product.grinds.map((g) => (
              <option key={g} value={g}>{mapLabel('grind', g)}</option>
            ))}
          </select>
        )}

        <select value={selectedWarehouse} onChange={(e) => setSelectedWarehouse(e.target.value)}>
          {WAREHOUSES.map((w) => (
            <option key={w.value} value={w.value}>Склад: {w.label}</option>
          ))}
        </select>
      </div>

      <div className="stock-line">
        {stock > 0 ? <span className="in-stock">В наличии: {stock} шт.</span> : <span className="out-stock">Нет на выбранном складе</span>}
      </div>

      <div className="card-footer">
        <div className="price-box">
          <span className="current-price">{currentVariant?.price} ₽</span>
          {currentVariant?.old_price && <span className="old-price">{currentVariant.old_price} ₽</span>}
        </div>

        {cartItem ? (
          <div className="qty-control">
            <button type="button" onClick={() => cartItem.quantity <= 1 ? removeFromCart(cartItem.key) : updateCartItem(cartItem.key, { quantity: cartItem.quantity - 1 })}>
              <Minus size={15} />
            </button>
            <span>{cartItem.quantity}</span>
            <button type="button" disabled={cartItem.quantity >= stock} onClick={() => updateCartItem(cartItem.key, { quantity: cartItem.quantity + 1 })}>
              <Plus size={15} />
            </button>
          </div>
        ) : (
          <button type="button" className="btn-dark" disabled={stock <= 0} onClick={() => addToCart(product, currentVariant, selectedGrind, selectedWarehouse, 1)}>
            В корзину
          </button>
        )}
      </div>
    </article>
  );
}