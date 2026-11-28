import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Star,
  ShoppingCart,
  Check,
  RefreshCw,
} from "lucide-react";

import { useCart } from "../components/CartContext";

import shoppingHero from "../assets/shopping-hero.jpg";
import shoppingHeroMobile from "../assets/shopping-hero-mobile.jpg";
import headphonesImg from "../assets/headphones.png";
import smartwatchImg from "../assets/smartwatch.png";
import sneakersImg from "../assets/sneakers.png";

import electronicsCategory from "../assets/categories/electronics.png";
import fashionCategory from "../assets/categories/fashion.png";
import footwearCategory from "../assets/categories/footwear.png";
import accessoriesCategory from "../assets/categories/accessories.png";
import homeCategory from "../assets/categories/home-living.png";
import audioCategory from "../assets/categories/audio.png";

const API_URL = "https://vayukart-backend.onrender.com/api/products";

const categories = [
  {
    name: "Electronics",
    image: electronicsCategory,
    description: "Gadgets & technology",
  },
  {
    name: "Fashion",
    image: fashionCategory,
    description: "Style your everyday",
  },
  {
    name: "Footwear",
    image: footwearCategory,
    description: "Step into comfort",
  },
  {
    name: "Accessories",
    image: accessoriesCategory,
    description: "Details that matter",
  },
  {
    name: "Home & Living",
    image: homeCategory,
    description: "Make it feel like home",
  },
  { name: "Audio", image: audioCategory, description: "Feel every beat" },
];

const localProductImages = {
  1: headphonesImg,
  2: smartwatchImg,
  3: sneakersImg,
};

const productExtras = {
  1: { oldPrice: 3999, rating: 4.8, tag: "BESTSELLER" },
  2: { oldPrice: 5999, rating: 4.7, tag: "TRENDING" },
  3: { oldPrice: 4499, rating: 4.9, tag: "POPULAR" },
  4: { oldPrice: 2999, rating: 4.5, tag: "NEW" },
  5: { oldPrice: 2499, rating: 4.6, tag: "POPULAR" },
  6: { oldPrice: 3299, rating: 4.4, tag: "NEW" },
};

const parsePrice = (value) => {
  const price = Number(String(value ?? 0).replace(/,/g, ""));
  return Number.isFinite(price) && price >= 0 ? price : 0;
};

const formatPrice = (value) =>
  Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

function Home() {
  const { addToCart, cartItems } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedProduct, setAddedProduct] = useState(null);

  const fetchProducts = async (signal) => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, { signal });

      const apiProducts = Array.isArray(response.data?.products)
        ? response.data.products
        : [];

      const formattedProducts = apiProducts.map((product) => {
        const id = product.id ?? product._id;
        const extras = productExtras[id] || {};

        return {
          ...product,
          id,
          price: parsePrice(product.price),
          oldPrice: parsePrice(product.oldPrice || extras.oldPrice || 0),
          rating: product.rating || extras.rating || 4.5,
          tag: product.tag || extras.tag || "FEATURED",
          image: product.image || localProductImages[id] || headphonesImg,
        };
      });

      setProducts(formattedProducts);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        console.error("Home products error:", err);
        setError("Unable to load products. Please try again.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts(controller.signal);
    return () => controller.abort();
  }, []);

  const trendingProducts = products.slice(0, 3);

  const openVani = () => {
    window.dispatchEvent(new Event("vani:open"));
  };

  const handleAddToCart = (product) => {
    addToCart(
      {
        ...product,
        price: parsePrice(product.price),
      },
      1,
    );

    setAddedProduct(product.id);

    window.setTimeout(() => {
      setAddedProduct((current) => (current === product.id ? null : current));
    }, 1500);
  };

  const isInCart = (productId) =>
    cartItems.some((item) => item.id === productId);

  return (
    <main className="w-full min-w-0 overflow-x-clip bg-white text-slate-900 transition-colors duration-300 dark:bg-[#0A1020] dark:text-white">
      {/* HERO SECTION */}

      <section className="relative mx-auto grid min-h-0 w-full max-w-[1500px] min-w-0 items-center gap-8 overflow-hidden px-4 py-10 sm:px-8 sm:py-16 lg:min-h-[620px] lg:grid-cols-2 lg:gap-12 lg:px-12 lg:py-20">
        <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-blue-400/10 blur-[100px]" />

        {/* Desktop hero background */}

        <div className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-full lg:block lg:w-[58%]">
          <img
            src={shoppingHero}
            alt="VayuKart shopping experience"
            className="h-full w-full object-cover object-left"
          />

          <div className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-white via-white/80 to-transparent dark:from-[#0A1020] dark:via-[#0A1020]/80 dark:to-transparent" />
        </div>

        <div className="relative z-10 w-full min-w-0 max-w-2xl">
          <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-[10px] font-semibold tracking-wide text-blue-700 min-[400px]:text-xs sm:mb-7 sm:px-4 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-300">
            <Sparkles size={14} />
            THE FUTURE OF SHOPPING
          </div>

          <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight min-[400px]:text-5xl sm:text-6xl lg:text-7xl">
            Shopping,
            <br />
            made{" "}
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              effortless.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-slate-500 sm:mt-7 sm:text-lg sm:leading-8 dark:text-slate-400">
            Discover products you'll love. Explore endless possibilities and let
            VANI help you find exactly what you need.
          </p>

          {/* Mobile hero image */}

          <div className="relative z-10 mt-7 h-48 w-full overflow-hidden rounded-2xl border border-slate-200/60 shadow-lg shadow-blue-950/5 min-[400px]:h-56 sm:h-64 lg:hidden dark:border-white/10">
            <img
              src={shoppingHeroMobile}
              alt="VayuKart shopping experience"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
            <Link
              to="/products"
              className="group flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 sm:gap-3 sm:px-7 sm:py-4 sm:text-sm"
            >
              Explore products
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

            <button
              type="button"
              onClick={openVani}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-3.5 text-xs font-semibold text-slate-700 backdrop-blur-sm transition hover:border-blue-400 hover:text-blue-600 sm:px-6 sm:py-4 sm:text-sm dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-400"
            >
              <Sparkles size={17} />
              Meet VANI
            </button>
          </div>

          {/* Hero features */}

          <div className="mt-9 grid grid-cols-3 gap-3 border-t border-slate-100 pt-6 sm:mt-12 sm:gap-5 sm:pt-7 dark:border-white/10">
            <div className="min-w-0">
              <p className="text-base font-semibold sm:text-xl">Smart</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs">
                AI-powered discovery
              </p>
            </div>

            <div className="min-w-0 border-l border-slate-200 pl-3 sm:pl-5 dark:border-white/10">
              <p className="text-base font-semibold sm:text-xl">Seamless</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs">
                Easy shopping experience
              </p>
            </div>

            <div className="min-w-0 border-l border-slate-200 pl-3 sm:pl-5 dark:border-white/10">
              <p className="text-base font-semibold sm:text-xl">One place</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs">
                Everything you need
              </p>
            </div>
          </div>
        </div>

        {/* Desktop floating product cards */}

        <div className="pointer-events-none relative z-10 mx-auto hidden min-h-[500px] w-full max-w-[600px] lg:block">
          <div className="absolute right-0 top-4 rounded-xl bg-[#0F172A] px-3 py-2 text-white shadow-lg">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600">
                <Sparkles size={12} />
              </div>

              <div>
                <p className="text-[11px] font-bold">VANI AI</p>
                <p className="text-[9px] text-slate-300">
                  Your Shopping Companion
                </p>
              </div>
            </div>
          </div>

          {[
            {
              image: headphonesImg,
              name: "Headphones",
              price: "₹2,999",
              position: "absolute -left-2 top-12",
            },
            {
              image: smartwatchImg,
              name: "Smart Watch",
              price: "₹4,999",
              position: "absolute right-0 top-36",
            },
            {
              image: sneakersImg,
              name: "Sneakers",
              price: "₹3,499",
              position: "absolute bottom-8 right-2",
            },
          ].map((item) => (
            <div
              key={item.name}
              className={`${item.position} w-[88px] overflow-hidden rounded-xl border border-white/80 bg-white/95 p-1.5 shadow-lg dark:border-white/10 dark:bg-[#17243D]`}
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-[52px] w-full rounded-lg bg-slate-50 object-contain p-1 dark:bg-[#263653]"
              />

              <p className="mt-1.5 truncate text-[9px] font-semibold text-slate-900 dark:text-white">
                {item.name}
              </p>

              <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                {item.price}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP BY CATEGORY */}

      <section className="border-t border-slate-100 bg-slate-50/70 py-12 sm:py-16 lg:py-20 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto w-full max-w-[1500px] min-w-0 px-4 sm:px-8 lg:px-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[2px] text-blue-600 dark:text-blue-400">
                EXPLORE VAYUKART
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight min-[400px]:text-3xl sm:text-4xl">
                Shop by category
              </h2>

              <p className="mt-3 text-xs leading-6 text-slate-500 sm:text-sm dark:text-slate-400">
                Explore collections made for every part of your life.
              </p>
            </div>

            <Link
              to="/products"
              className="flex shrink-0 items-center gap-2 text-xs font-semibold text-blue-600 transition hover:gap-3 sm:text-sm dark:text-blue-400"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5 sm:rounded-2xl dark:border-white/10 dark:bg-[#111C31] dark:hover:border-blue-400/40"
              >
                <div className="relative flex h-28 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,_rgba(147,197,253,0.75)_0%,_rgba(239,246,255,1)_72%)] min-[400px]:h-32 sm:h-40 dark:bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.75)_0%,_rgba(23,36,61,1)_72%)]">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="relative z-10 h-full w-full object-contain p-2 transition duration-500 group-hover:scale-110 sm:p-4"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-blue-100/30 to-transparent dark:from-blue-950/20" />
                </div>

                <div className="min-w-0 p-3 sm:p-4">
                  <h3 className="break-words text-xs font-semibold min-[400px]:text-sm sm:text-base">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-[10px] leading-4 text-slate-500 sm:text-xs dark:text-slate-400">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}

      <section className="bg-white py-12 sm:py-16 lg:py-20 dark:bg-[#0A1020]">
        <div className="mx-auto w-full max-w-[1500px] min-w-0 px-4 sm:px-8 lg:px-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-10 sm:gap-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[2px] text-blue-600 dark:text-blue-400">
                HANDPICKED FOR YOU
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight min-[400px]:text-3xl sm:text-4xl">
                Trending products
              </h2>

              <p className="mt-3 text-xs leading-6 text-slate-500 sm:text-sm dark:text-slate-400">
                Discover what everyone is loving right now.
              </p>
            </div>

            <Link
              to="/products"
              className="flex shrink-0 items-center gap-2 text-xs font-semibold text-blue-600 transition hover:gap-3 sm:text-sm dark:text-blue-400"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>

          {/* LOADING STATE */}

          {loading && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-[270px] animate-pulse rounded-xl border border-slate-200 bg-slate-100 sm:h-[380px] sm:rounded-2xl dark:border-white/10 dark:bg-[#111C31]"
                />
              ))}
            </div>
          )}

          {/* ERROR STATE */}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center sm:p-8 dark:border-red-400/20 dark:bg-red-500/5">
              <p className="text-sm font-medium text-red-600 dark:text-red-400">
                {error}
              </p>

              <button
                type="button"
                onClick={() => fetchProducts()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          )}

          {/* EMPTY STATE */}

          {!loading && !error && products.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-12 text-center sm:py-16 dark:border-white/10 dark:bg-[#111C31]">
              <ShoppingCart size={32} className="mx-auto text-slate-400" />

              <p className="mt-4 font-semibold">No products available yet</p>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Products will appear here once they are added.
              </p>

              <Link
                to="/products"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400"
              >
                Explore products <ArrowRight size={16} />
              </Link>
            </div>
          )}

          {/* PRODUCT CARDS */}

          {!loading && !error && trendingProducts.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {trendingProducts.map((product) => (
                <div
                  key={product.id}
                  className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 sm:rounded-2xl dark:border-white/10 dark:bg-[#111C31] dark:hover:shadow-black/20"
                >
                  {/* PRODUCT IMAGE */}

                  <Link
                    to={`/products/${product.id}`}
                    className="relative flex h-[155px] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,_rgba(147,197,253,0.75)_0%,_rgba(239,246,255,1)_72%)] p-3 transition-colors min-[400px]:h-[180px] sm:h-[250px] sm:p-7 dark:bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.75)_0%,_rgba(23,36,61,1)_72%)]"
                  >
                    <span className="absolute left-2 top-2 z-10 max-w-[85%] truncate rounded-full bg-blue-600 px-2 py-1 text-[8px] font-bold tracking-wide text-white sm:left-4 sm:top-4 sm:px-3 sm:text-[10px]">
                      {product.tag}
                    </span>

                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          localProductImages[product.id] || headphonesImg;
                      }}
                      className="relative z-10 h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  </Link>

                  {/* PRODUCT DETAILS */}

                  <div className="min-w-0 p-3 sm:p-5">
                    <p className="truncate text-[10px] text-slate-400 sm:text-xs">
                      {product.category || "General"}
                    </p>

                    <Link to={`/products/${product.id}`}>
                      <h3 className="mt-2 break-words text-sm font-semibold transition hover:text-blue-600 sm:text-base dark:hover:text-blue-400">
                        {product.name}
                      </h3>
                    </Link>

                    <div className="mt-2 flex min-w-0 items-center gap-1 text-xs sm:mt-3 sm:text-sm">
                      <Star
                        size={13}
                        className="shrink-0 fill-amber-400 text-amber-400 sm:h-[14px] sm:w-[14px]"
                      />

                      <span className="font-semibold">{product.rating}</span>

                      <span className="truncate text-[10px] text-slate-400 sm:text-xs">
                        · Customer rating
                      </span>
                    </div>

                    <div className="mt-4 flex min-w-0 items-center justify-between gap-2 sm:mt-5 sm:gap-3">
                      <div className="min-w-0">
                        <span className="text-sm font-bold sm:text-lg">
                          ₹{formatPrice(product.price)}
                        </span>

                        {product.oldPrice > product.price && (
                          <span className="ml-1 text-[10px] text-slate-400 line-through sm:ml-2 sm:text-sm">
                            ₹{formatPrice(product.oldPrice)}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        aria-label={`Add ${product.name} to cart`}
                        onClick={() => handleAddToCart(product)}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition hover:scale-105 sm:h-11 sm:w-11 ${
                          addedProduct === product.id
                            ? "bg-emerald-600"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {addedProduct === product.id ? (
                          <Check size={17} />
                        ) : (
                          <ShoppingCart size={17} />
                        )}
                      </button>
                    </div>

                    {addedProduct === product.id && (
                      <p className="mt-2 text-[10px] font-medium text-emerald-600 sm:text-xs dark:text-emerald-400">
                        Added to cart successfully
                      </p>
                    )}

                    {isInCart(product.id) && addedProduct !== product.id && (
                      <p className="mt-2 text-[10px] text-slate-400 sm:text-xs">
                        Already in your cart
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BOTTOM STRIP */}

      <section className="border-t border-slate-100 bg-slate-50/80 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto flex w-full max-w-[1500px] min-w-0 flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-8 sm:py-7 lg:px-12">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[2px] text-slate-400 sm:text-xs">
              DISCOVER YOUR WORLD
            </p>

            <p className="mt-1 text-xs font-medium sm:text-sm">
              Everything you love, all in one place.
            </p>
          </div>

          <Link
            to="/products"
            className="flex shrink-0 items-center gap-2 text-xs font-medium text-blue-600 transition hover:gap-3 sm:text-sm dark:text-blue-400"
          >
            Explore categories <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
