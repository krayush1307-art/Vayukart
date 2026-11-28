import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "vayukart-cart";

// Safely load cart data from localStorage
const getSavedCart = () => {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) return [];

    return parsedCart.filter(
      (item) =>
        item &&
        item.id !== undefined &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0 &&
        Number.isInteger(Number(item.quantity)) &&
        Number(item.quantity) > 0,
    );
  } catch (error) {
    console.error("Unable to load cart:", error);
    return [];
  }
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(getSavedCart);

  // Save cart whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [cartItems]);

  // Sync cart changes across browser tabs
  useEffect(() => {
    const syncCart = (event) => {
      if (event.key !== CART_STORAGE_KEY) return;

      try {
        const updatedCart = event.newValue ? JSON.parse(event.newValue) : [];

        if (Array.isArray(updatedCart)) {
          setCartItems(
            updatedCart.filter(
              (item) =>
                item &&
                item.id !== undefined &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0,
            ),
          );
        }
      } catch (error) {
        console.error("Unable to sync cart:", error);
      }
    };

    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  // Add product to cart
  const addToCart = (product, quantity = 1) => {
    const validQuantity = Math.floor(Number(quantity));

    if (
      !product ||
      product.id === undefined ||
      !Number.isFinite(Number(product.price)) ||
      Number(product.price) < 0 ||
      !Number.isFinite(validQuantity) ||
      validQuantity < 1
    ) {
      return;
    }

    setCartItems((currentItems) => {
      const existingProduct = currentItems.find(
        (item) => item.id === product.id,
      );

      if (existingProduct) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: item.quantity + validQuantity,
              }
            : item,
        );
      }

      return [...currentItems, { ...product, quantity: validQuantity }];
    });
  };

  // Update product quantity
  const updateQuantity = (productId, quantity) => {
    const validQuantity = Math.floor(Number(quantity));

    if (!Number.isFinite(validQuantity) || validQuantity < 1) {
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === productId ? { ...item, quantity: validQuantity } : item,
      ),
    );
  };

  // Remove product
  const removeFromCart = (productId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId),
    );
  };

  // Clear entire cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Total quantity of all products
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  // Total price
  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
