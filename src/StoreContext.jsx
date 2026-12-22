import { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  CART: 'tc_shop_cart_v1',
  FAVORITES: 'tc_shop_fav_v1',
  COMPARE: 'tc_shop_compare_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));
  const [favorites, setFavorites] = useState(() => readStorage(STORAGE_KEYS.FAVORITES, []));
  const [compare, setCompare] = useState(() => readStorage(STORAGE_KEYS.COMPARE, []));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify(compare));
  }, [compare]);

  const makeItemKey = (productId, variantId, grind, warehouse) =>
    `${productId}_${variantId}_${grind || 'none'}_${warehouse}`;

  const addToCart = (product, variant, grind, warehouse, qty = 1) => {
    const maxStock = variant.stock_by_warehouse?.[warehouse] ?? variant.stock ?? 0;
    if (maxStock <= 0) return;

    const key = makeItemKey(product.id, variant.id, grind, warehouse);
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        const nextQty = Math.min(existing.quantity + qty, maxStock);
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          product,
          variantId: variant.id,
          grind: grind || null,
          warehouse,
          quantity: Math.min(qty, maxStock),
          selected: true,
        },
      ];
    });
  };
  const updateCartItem = (key, updates) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const nextVariantId = updates.variantId ?? item.variantId;
        const nextGrind = updates.grind !== undefined ? updates.grind : item.grind;
        const nextWarehouse = updates.warehouse ?? item.warehouse;
        const variant =
          item.product.variants.find((v) => v.id === nextVariantId) ||
          item.product.variants[0];
        const maxStock = variant?.stock_by_warehouse?.[nextWarehouse] ?? 0;
        const rawQty = updates.quantity !== undefined ? updates.quantity : item.quantity;
        const safeQty = maxStock > 0 ? Math.max(1, Math.min(rawQty, maxStock)) : 0;

        return {
          ...item,
          ...updates,
          key: makeItemKey(item.productId, nextVariantId, nextGrind, nextWarehouse),
          variantId: nextVariantId,
          grind: nextGrind,
          warehouse: nextWarehouse,
          quantity: safeQty,
        };
      })
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setCart([]);

  const toggleSelectItem = (key) => {
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, selected: !item.selected } : item))
    );
  };

  const toggleSelectAll = (checked) => {
    setCart((prev) => prev.map((item) => ({ ...item, selected: checked })));
  };

  const removeOrderedItems = () => {
    setCart((prev) => prev.filter((item) => !item.selected));
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const toggleCompare = (productId) => {
    setCompare((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        favorites,
        compare,
        totalCartCount,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        toggleSelectItem,
        toggleSelectAll,
        removeOrderedItems,
        toggleFavorite,
        toggleCompare,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);