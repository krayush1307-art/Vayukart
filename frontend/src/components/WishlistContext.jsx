import { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext(null);

const WISHLIST_STORAGE_KEY = "vayukart-wishlist";

const getSavedWishlist = () => {
  try {
    const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) => item && item.id !== undefined && typeof item.name === "string",
    );
  } catch (error) {
    console.error("Unable to load wishlist:", error);
    return [];
  }
};

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState(getSavedWishlist);

  // Save wishlist whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
    } catch (error) {
      console.error("Unable to save wishlist:", error);
    }
  }, [wishlistItems]);

  // Add or remove a product
  const toggleWishlist = (product) => {
    if (!product || product.id === undefined) return;

    setWishlistItems((currentItems) => {
      const alreadyExists = currentItems.some((item) => item.id === product.id);

      if (alreadyExists) {
        return currentItems.filter((item) => item.id !== product.id);
      }

      return [...currentItems, product];
    });
  };

  // Check whether a product is wishlisted
  const isWishlisted = (productId) => {
    return wishlistItems.some((item) => item.id === productId);
  };

  // Remove a product
  const removeFromWishlist = (productId) => {
    setWishlistItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId),
    );
  };

  // Clear wishlist
  const clearWishlist = () => {
    setWishlistItems([]);
  };

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        toggleWishlist,
        isWishlisted,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
}
