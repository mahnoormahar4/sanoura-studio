"use client";

import { createContext, useContext, useEffect, useState } from "react";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("sanoura_cart") || "[]"));
      setWishlist(JSON.parse(localStorage.getItem("sanoura_wishlist") || "[]"));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("sanoura_cart", JSON.stringify(cart));
      localStorage.setItem("sanoura_wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [cart, wishlist, ready]);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.key === item.key);
      if (existing) {
        return prev.map((i) =>
          i.key === item.key
            ? { ...i, quantity: Math.min(i.quantity + item.quantity, item.stock || 99) }
            : i
        );
      }
      return [...prev, item];
    });
  };

  const updateQuantity = (key, quantity) =>
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, quantity) } : i))
    );

  const removeFromCart = (key) => setCart((prev) => prev.filter((i) => i.key !== key));
  const clearCart = () => setCart([]);

  const toggleWishlist = (id) =>
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const cartCount = cart.reduce((n, i) => n + i.quantity, 0);
  const cartSubtotal = cart.reduce((n, i) => n + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart, wishlist, ready, cartCount, cartSubtotal,
        addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);