import { useEffect, useState } from "react";
import {
  Star,
  Heart,
  ShoppingCart,
  Zap,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";

import { useTheme } from "../components/ThemeContext";
import { useCart } from "../components/CartContext";
import { useWishlist } from "../components/WishlistContext";

// Local fallback images
import headphonesImg from "../assets/headphones.png";
import smartwatchImg from "../assets/smartwatch.png";
import sneakersImg from "../assets/sneakers.png";

// Local image fallback based on product name/category
const getLocalProductImage = (product) => {
  const name = (product?.name || "").toLowerCase();
  const category = (product?.category || "").toLowerCase();

  if (
    name.includes("headphone") ||
    name.includes("earphone") ||
    name.includes("earbud")
  ) {
    return headphonesImg;
  }

  if (name.includes("watch") || category.includes("watch")) {
    return smartwatchImg;
  }

  if (
    name.includes("sneaker") ||
    name.includes("shoe") ||
    category.includes("footwear")
  ) {
    return sneakersImg;
  }

  return null;
};

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { theme } = useTheme();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const isDark = theme === "dark";

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectionAdded, setSelectionAdded] = useState(false);

  // Fetch product details
  useEffect(() => {
    const controller = new AbortController();

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setQuantity(1);
        setAddedToCart(false);
        setSelectionAdded(false);

        const response = await fetch(
          `https://vayukart-backend.onrender.com/api/products/${id}`,
          { signal: controller.signal },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Product not found");
        }

        const fetchedProduct = data.product || data;

        if (!fetchedProduct || !fetchedProduct.id) {
          throw new Error("Product not found");
        }

        setProduct(fetchedProduct);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Product details error:", err);
          setError(err.message || "Unable to load product");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  // Theme styles
  const pageBg = isDark ? "bg-[#0A1020]" : "bg-[#F8FAFD]";
  const headingText = isDark ? "text-white" : "text-slate-900";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const surface = isDark
    ? "border-white/10 bg-[#111A2D]"
    : "border-slate-200 bg-white";

  const imageBackground = isDark
    ? "bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.75)_0%,_rgba(23,36,61,1)_72%)]"
    : "bg-[radial-gradient(ellipse_at_center,_rgba(147,197,253,0.75)_0%,_rgba(239,246,255,1)_72%)]";

  // Loading state
  if (loading) {
    return (
      <main
        className={`flex min-h-[70vh] w-full items-center justify-center px-4 ${pageBg}`}
      >
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />

          <p className={`mt-4 text-sm ${mutedText}`}>
            Loading product details...
          </p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <main
        className={`flex min-h-[70vh] w-full items-center justify-center px-4 ${pageBg}`}
      >
        <div className="w-full max-w-md text-center">
          <h1 className={`text-2xl font-bold ${headingText}`}>
            Product not found
          </h1>

          <p className={`mt-2 break-words text-sm ${mutedText}`}>
            {error || "The product you are looking for does not exist."}
          </p>

          <button
            onClick={() => navigate("/products")}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Browse Products
          </button>
        </div>
      </main>
    );
  }

  // Product calculations
  const price = Number(product.price) || 0;
  const oldPrice = Number(product.oldPrice) || 0;

  const discount =
    oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const stock = Number(product.stock) || 0;

  const isProductWishlisted = isWishlisted(product.id);

  // Image handling:
  // 1. Use database image if available.
  // 2. Otherwise use local fallback.
  const localImage = getLocalProductImage(product);
  const imageSource = product.image || localImage;

  // Wishlist
  const handleWishlist = () => {
    toggleWishlist(product);
  };

  // Add to cart
  const handleAddToCart = () => {
    if (selectionAdded || stock <= 0) return;

    addToCart(product, quantity);

    setAddedToCart(true);
    setSelectionAdded(true);
  };

  // Buy now
  const handleBuyNow = () => {
    if (stock <= 0) return;

    if (!selectionAdded) {
      addToCart(product, quantity);

      setSelectionAdded(true);
      setAddedToCart(true);
    }

    navigate("/cart");
  };

  // Quantity
  const handleQuantityChange = (newQuantity) => {
    setQuantity(newQuantity);
    setSelectionAdded(false);
    setAddedToCart(false);
  };

  // Image fallback handler
  const handleImageError = (e) => {
    const img = e.currentTarget;

    // Prevent repeated fallback attempts
    if (img.dataset.fallbackApplied === "true") {
      img.style.display = "none";
      return;
    }

    // Try local image if original image fails
    if (localImage && img.src !== localImage) {
      img.dataset.fallbackApplied = "true";
      img.src = localImage;
      return;
    }

    img.style.display = "none";
  };

  return (
    <main
      className={`min-h-screen w-full min-w-0 overflow-x-clip ${pageBg} transition-colors duration-300`}
    >
      <section className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 sm:px-8 sm:py-10 lg:px-10">
        {/* BREADCRUMB */}

        <div
          className={`mb-6 flex flex-wrap items-center gap-2 text-xs sm:mb-8 sm:text-sm ${mutedText}`}
        >
          <button onClick={() => navigate("/")} className="hover:text-blue-500">
            Home
          </button>

          <span>/</span>

          <button
            onClick={() => navigate("/products")}
            className="hover:text-blue-500"
          >
            Products
          </button>

          <span>/</span>

          <span className="max-w-[180px] truncate text-blue-500 sm:max-w-none">
            {product.category}
          </span>
        </div>

        {/* MAIN PRODUCT SECTION */}

        <div className="grid min-w-0 grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-2 lg:gap-14">
          {/* PRODUCT IMAGE */}

          <div className="min-w-0">
            <div
              className={`relative mx-auto flex aspect-square w-full max-h-[480px] items-center justify-center overflow-hidden rounded-2xl border p-5 sm:rounded-3xl sm:p-10 lg:max-h-none lg:p-12 ${surface} ${imageBackground}`}
            >
              {imageSource ? (
                <img
                  src={imageSource}
                  alt={product.name}
                  onError={handleImageError}
                  className="relative z-10 h-full w-full object-contain transition-transform duration-500 hover:scale-105"
                />
              ) : (
                <span className={`text-sm ${mutedText}`}>
                  Image not available
                </span>
              )}

              {/* PRODUCT TAG */}

              <span className="absolute left-3 top-3 z-20 max-w-[65%] truncate rounded-full bg-blue-600 px-3 py-1.5 text-[10px] font-bold tracking-wide text-white sm:left-6 sm:top-6 sm:px-4 sm:py-2 sm:text-xs">
                {product.tag || "PRODUCT"}
              </span>

              {/* DISCOUNT */}

              {discount > 0 && (
                <span className="absolute bottom-3 left-3 z-20 rounded-lg bg-emerald-500 px-3 py-1.5 text-[10px] font-bold text-white sm:bottom-6 sm:left-6 sm:px-3 sm:py-2 sm:text-xs">
                  {discount}% OFF
                </span>
              )}

              {/* WISHLIST */}

              <button
                onClick={handleWishlist}
                aria-label={
                  isProductWishlisted
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                aria-pressed={isProductWishlisted}
                className={`absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-colors sm:right-6 sm:top-6 sm:h-11 sm:w-11 ${
                  isProductWishlisted
                    ? "bg-rose-500 text-white"
                    : "bg-white text-slate-600 hover:text-rose-500 dark:bg-[#111A2D] dark:text-slate-300"
                }`}
              >
                <Heart
                  size={19}
                  fill={isProductWishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>
          </div>

          {/* PRODUCT INFORMATION */}

          <div className="flex min-w-0 flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
              {product.category}
            </p>

            <h1
              className={`mt-3 break-words text-2xl font-bold leading-tight tracking-tight min-[400px]:text-3xl sm:mt-4 sm:text-4xl ${headingText}`}
            >
              {product.name}
            </h1>

            <p className={`mt-3 break-words text-sm ${mutedText}`}>
              Brand: <span className={headingText}>{product.brand}</span>
            </p>

            {/* RATING */}

            {product.rating != null && (
              <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
                <div className="flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-bold text-white">
                  {product.rating}
                  <Star size={12} fill="currentColor" />
                </div>

                {product.reviews != null && (
                  <span className={`text-xs sm:text-sm ${mutedText}`}>
                    {product.reviews} customer reviews
                  </span>
                )}
              </div>
            )}

            <div
              className={`my-5 border-t sm:my-7 ${
                isDark ? "border-white/10" : "border-slate-200"
              }`}
            />

            {/* PRICE */}

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span
                className={`text-2xl font-bold min-[400px]:text-3xl ${headingText}`}
              >
                ₹{price.toLocaleString("en-IN")}
              </span>

              {oldPrice > price && (
                <>
                  <span
                    className={`text-sm line-through sm:text-base ${mutedText}`}
                  >
                    ₹{oldPrice.toLocaleString("en-IN")}
                  </span>

                  <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-500 sm:text-xs">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <p className={`mt-2 text-xs ${mutedText}`}>
              Inclusive of all taxes
            </p>

            {/* DESCRIPTION */}

            <p
              className={`mt-5 break-words text-sm leading-7 sm:mt-7 ${mutedText}`}
            >
              {product.description || "No description available."}
            </p>

            {/* STOCK */}

            <p
              className={`mt-4 text-sm font-semibold ${
                stock > 0 ? "text-emerald-500" : "text-rose-500"
              }`}
            >
              {stock > 0 ? `${stock} units available` : "Out of stock"}
            </p>

            {/* QUANTITY */}

            <div className="mt-6 sm:mt-8">
              <p className={`mb-3 text-sm font-semibold ${headingText}`}>
                Quantity
              </p>

              <div
                className={`flex h-12 w-fit items-center rounded-xl border ${surface}`}
              >
                <button
                  onClick={() =>
                    handleQuantityChange(Math.max(1, quantity - 1))
                  }
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className={`flex h-full w-11 items-center justify-center sm:w-12 ${mutedText} transition hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <Minus size={16} />
                </button>

                <span
                  className={`w-10 text-center font-semibold ${headingText}`}
                >
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    handleQuantityChange(Math.min(stock, quantity + 1))
                  }
                  disabled={quantity >= stock}
                  aria-label="Increase quantity"
                  className={`flex h-full w-11 items-center justify-center sm:w-12 ${mutedText} transition hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* ACTION BUTTONS */}

            <div className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:mt-7">
              <button
                onClick={handleAddToCart}
                disabled={addedToCart || stock <= 0}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
                  stock <= 0
                    ? "bg-slate-500 text-white"
                    : addedToCart
                      ? "bg-emerald-500 text-white"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {stock <= 0 ? (
                  "Out of Stock"
                ) : addedToCart ? (
                  <>
                    <Check size={18} />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart size={18} />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={stock <= 0}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-blue-600 px-4 py-3.5 text-sm font-semibold text-blue-500 transition-colors hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Zap size={18} />
                Buy Now
              </button>
            </div>

            {/* SERVICE BENEFITS */}

            <div
              className={`mt-7 grid grid-cols-1 gap-4 border-t pt-6 min-[400px]:grid-cols-2 sm:mt-8 sm:pt-7 lg:grid-cols-3 ${
                isDark ? "border-white/10" : "border-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <Truck size={21} className="shrink-0 text-blue-500" />

                <div>
                  <p className={`text-xs font-semibold ${headingText}`}>
                    Free Delivery
                  </p>

                  <p className={`mt-1 text-[10px] ${mutedText}`}>
                    On eligible orders
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck size={21} className="shrink-0 text-blue-500" />

                <div>
                  <p className={`text-xs font-semibold ${headingText}`}>
                    Secure Payment
                  </p>

                  <p className={`mt-1 text-[10px] ${mutedText}`}>
                    Safe checkout
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <RotateCcw size={21} className="shrink-0 text-blue-500" />

                <div>
                  <p className={`text-xs font-semibold ${headingText}`}>
                    Easy Returns
                  </p>

                  <p className={`mt-1 text-[10px] ${mutedText}`}>
                    As per policy
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PRODUCT INFORMATION */}

        <section
          className={`mt-10 rounded-2xl border p-5 sm:mt-16 sm:rounded-3xl sm:p-9 ${surface}`}
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            Product Information
          </p>

          <h2 className={`mt-3 text-xl font-bold sm:text-2xl ${headingText}`}>
            About this product
          </h2>

          <p
            className={`mt-4 max-w-3xl break-words text-sm leading-7 ${mutedText}`}
          >
            {product.description || "No additional information available."}
          </p>

          {/* FEATURES */}

          {Array.isArray(product.features) && product.features.length > 0 && (
            <div className="mt-7 sm:mt-9">
              <h3 className={`text-base font-bold ${headingText}`}>
                Key Features
              </h3>

              <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {product.features.map((feature, index) => (
                  <li
                    key={`${feature}-${index}`}
                    className={`flex min-w-0 items-start gap-3 break-words text-sm ${mutedText}`}
                  >
                    <Check
                      size={17}
                      className="mt-0.5 shrink-0 text-blue-500"
                    />

                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default ProductDetails;
