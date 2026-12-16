import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('localmart_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('localmart_cart', JSON.stringify(cart));
    } catch (err) {
      console.error('Failed to save cart to localStorage', err);
    }
  }, [cart]);

  // Derived: Current Shop in cart (if any)
  const cartShop = cart.length > 0 ? { id: cart[0].shopId, name: cart[0].shopName } : null;

  const addToCart = (product, quantity = 1) => {
    // If cart has items from another shop, confirm replacement
    if (cart.length > 0 && cart[0].shopId !== product.shopId) {
      const confirmChange = window.confirm(
        `Your cart currently contains items from "${cart[0].shopName}".\n\nEach order is prepared and delivered by a single local neighborhood shop. Would you like to clear your cart and start fresh with "${product.shopName}"?`
      );
      if (!confirmChange) {
        return false;
      }
      setCart([
        {
          id: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          shopId: product.shopId,
          shopName: product.shopName,
          stockQuantity: product.stockQuantity,
          quantity: Math.min(quantity, product.stockQuantity || 99),
        },
      ]);
      return true;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex].quantity = Math.min(newQty, product.stockQuantity || 99);
        return updated;
      } else {
        return [
          ...prevCart,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            shopId: product.shopId,
            shopName: product.shopName,
            stockQuantity: product.stockQuantity,
            quantity: Math.min(quantity, product.stockQuantity || 99),
          },
        ];
      }
    });
    return true;
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === productId) {
          const validQty = Math.min(newQuantity, item.stockQuantity || 99);
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartShop,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
