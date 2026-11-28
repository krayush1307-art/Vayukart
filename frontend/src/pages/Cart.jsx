import { Link } from "react-router-dom";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";

import { useTheme } from "../components/ThemeContext";
import { useCart } from "../components/CartContext";

function Cart() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
  } = useCart();

  const deliveryCharge = cartTotal >= 999 || cartTotal === 0 ? 0 : 49;
  const grandTotal = cartTotal + deliveryCharge;

  const surface = isDark
    ? "border-white/10 bg-[#111A2D]"
    : "border-slate-200 bg-white";

  const heading = isDark ? "text-white" : "text-slate-900";
  const muted = isDark ? "text-slate-400" : "text-slate-500";

  const formatPrice = (price) => `₹${Number(price).toLocaleString("en-IN")}`;

  const handleClearCart = () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove all items from your cart?",
    );

    if (confirmed) {
      clearCart();
    }
  };

  return (
    <main
      className={`min-h-screen px-5 pb-20 pt-10 transition-colors duration-300 sm:px-8 lg:px-10 ${
        isDark ? "bg-[#0A1020]" : "bg-[#F8FAFD]"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        {/* PAGE HEADING */}
        <div className="mb-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            Your shopping space
          </p>

          <h1 className={`text-3xl font-bold sm:text-4xl ${heading}`}>
            Shopping Cart
          </h1>

          <p className={`mt-3 text-sm ${muted}`}>
            Review your items and get ready for checkout.
          </p>
        </div>

        {cartItems.length === 0 ? (
          /* EMPTY CART */
          <div
            className={`rounded-3xl border px-6 py-20 text-center ${surface}`}
          >
            <div
              className={`mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full ${
                isDark ? "bg-blue-500/10" : "bg-blue-50"
              }`}
            >
              <ShoppingBag size={42} className="text-blue-500" />
            </div>

            <h2 className={`text-2xl font-bold ${heading}`}>
              Your cart is waiting!
            </h2>

            <p className={`mx-auto mt-3 max-w-md text-sm leading-6 ${muted}`}>
              Looks like you haven't added anything yet. Explore our collection
              and find something you'll love.
            </p>

            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
            {/* CART ITEMS */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`text-lg font-bold ${heading}`}>
                    Your Items ({cartItems.length})
                  </h2>

                  <p className={`mt-1 text-xs ${muted}`}>
                    {cartCount} total units in your cart
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to="/products"
                    className="flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-600"
                  >
                    <ArrowLeft size={16} />
                    Continue Shopping
                  </Link>

                  <button
                    onClick={handleClearCart}
                    className="flex items-center gap-1.5 text-sm font-semibold text-rose-500 transition hover:text-rose-600"
                  >
                    <Trash2 size={15} />
                    Clear Cart
                  </button>
                </div>
              </div>

              {cartItems.map((item) => (
                <article
                  key={item.id}
                  className={`flex flex-col gap-5 rounded-2xl border p-4 sm:flex-row sm:items-center sm:p-5 ${surface}`}
                >
                  {/* PRODUCT IMAGE */}
                  <div
                    className={`flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl p-3 sm:w-36 ${
                      isDark
                        ? "bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.75)_0%,_rgba(23,36,61,1)_72%)]"
                        : "bg-[radial-gradient(ellipse_at_center,_rgba(147,197,253,0.75)_0%,_rgba(239,246,255,1)_72%)]"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {/* PRODUCT INFO */}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">
                      {item.category}
                    </p>

                    <h3 className={`mt-2 text-base font-bold ${heading}`}>
                      {item.name}
                    </h3>

                    {item.brand && (
                      <p className={`mt-1 text-xs ${muted}`}>{item.brand}</p>
                    )}

                    <p className={`mt-3 text-lg font-bold ${heading}`}>
                      {formatPrice(item.price)}
                    </p>

                    {/* QUANTITY */}
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <div
                        className={`flex items-center rounded-lg border ${
                          isDark ? "border-white/10" : "border-slate-200"
                        }`}
                      >
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease ${item.name} quantity`}
                          className={`p-2 transition hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-30 ${muted}`}
                        >
                          <Minus size={15} />
                        </button>

                        <span
                          className={`min-w-8 text-center text-sm font-semibold ${heading}`}
                        >
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          aria-label={`Increase ${item.name} quantity`}
                          className={`p-2 transition hover:text-blue-500 ${muted}`}
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* ITEM TOTAL */}
                  <div className="text-left sm:text-right">
                    <p className={`text-xs ${muted}`}>Item Total</p>

                    <p className={`mt-1 text-lg font-bold ${heading}`}>
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </article>
              ))}
            </section>

            {/* ORDER SUMMARY */}
            <aside
              className={`rounded-2xl border p-6 lg:sticky lg:top-24 ${surface}`}
            >
              <h2 className={`text-lg font-bold ${heading}`}>Order Summary</h2>

              <div
                className={`my-6 space-y-4 border-b pb-6 ${
                  isDark ? "border-white/10" : "border-slate-100"
                }`}
              >
                <div className="flex justify-between text-sm">
                  <span className={muted}>Subtotal ({cartCount} items)</span>

                  <span className={`font-semibold ${heading}`}>
                    {formatPrice(cartTotal)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className={muted}>Delivery</span>

                  <span className="font-semibold text-emerald-500">
                    {deliveryCharge === 0
                      ? "FREE"
                      : formatPrice(deliveryCharge)}
                  </span>
                </div>

                {cartTotal > 0 && cartTotal < 999 && (
                  <p className="text-xs text-blue-500">
                    Add {formatPrice(999 - cartTotal)} more for free delivery.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-base font-bold ${heading}`}>
                  Total Amount
                </span>

                <span className="text-xl font-bold text-blue-500">
                  {formatPrice(grandTotal)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Proceed to Checkout
                <ArrowRight size={17} />
              </Link>

              <p className={`mt-3 text-center text-xs ${muted}`}>
                Review your delivery details before placing your order.
              </p>

              <div
                className={`mt-7 space-y-4 border-t pt-6 ${
                  isDark ? "border-white/10" : "border-slate-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Truck size={19} className="text-blue-500" />

                  <span className={`text-xs ${muted}`}>
                    Free delivery on orders above ₹999
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldCheck size={19} className="text-blue-500" />

                  <span className={`text-xs ${muted}`}>
                    Secure checkout experience
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <PackageCheck size={19} className="text-blue-500" />

                  <span className={`text-xs ${muted}`}>
                    Easy order tracking
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;
