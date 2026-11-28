import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  PackageOpen,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useTheme } from "../components/ThemeContext";
import { useWishlist } from "../components/WishlistContext";
import { useCart } from "../components/CartContext";

function Wishlist() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const { wishlistItems, wishlistCount, removeFromWishlist, clearWishlist } =
    useWishlist();

  const { addToCart } = useCart();

  const imageBackground = isDark
    ? "bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.75)_0%,_rgba(23,36,61,1)_72%)]"
    : "bg-[radial-gradient(ellipse_at_center,_rgba(147,197,253,0.75)_0%,_rgba(239,246,255,1)_72%)]";

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900 transition-colors dark:bg-[#080f1d] dark:text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400">
              <Heart size={17} />
              Your favourites
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Wishlist
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Keep the products you love, all in one place.
            </p>
          </div>

          {wishlistCount > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {wishlistCount} {wishlistCount === 1 ? "item" : "items"}
              </span>

              <button
                onClick={clearWishlist}
                className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <Trash2 size={16} />
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Empty wishlist */}
        {wishlistItems.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-gray-200 bg-white px-6 text-center dark:border-white/10 dark:bg-[#111c2e]">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <PackageOpen size={36} strokeWidth={1.5} />
            </div>

            <h2 className="text-xl font-semibold">Your wishlist is empty</h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
              Looks like you haven't saved anything yet. Explore our collection
              and add products you love.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          /* Wishlist products */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {wishlistItems.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-[#111c2e] dark:hover:shadow-blue-950/30"
              >
                {/* Product image */}
                <div
                  className={`relative flex h-56 items-center justify-center overflow-hidden ${imageBackground}`}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain p-7 transition duration-500 group-hover:scale-105"
                  />

                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    title="Remove from wishlist"
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-red-500 shadow-sm transition hover:bg-red-50 dark:bg-[#101b2c]/90 dark:hover:bg-red-950"
                  >
                    <Heart size={19} fill="currentColor" />
                  </button>
                </div>

                {/* Product information */}
                <div className="p-5">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {product.category}
                  </p>

                  <h3 className="line-clamp-2 min-h-12 text-base font-semibold">
                    {product.name}
                  </h3>

                  {product.brand && (
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {product.brand}
                    </p>
                  )}

                  <p className="mt-3 text-xl font-bold">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => addToCart(product)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <ShoppingCart size={17} />
                      Add to Cart
                    </button>

                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name}`}
                      title="Remove"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-white/10 dark:text-gray-400 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
