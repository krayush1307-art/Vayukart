import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Sparkles,
  Sun,
  Moon,
  ChevronRight,
  LogOut,
} from "lucide-react";

import { useAuth } from "./AuthContext";
import { useTheme } from "./ThemeContext";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";

import lightLogo from "../assets/vayukart-logo-light.jpg";
import darkLogo from "../assets/vayukart-logo-dark.jpg";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const navigate = useNavigate();

  const navLinks = [
    { label: "Discover", path: "/" },
    { label: "Categories", path: "/products" },
    { label: "New Arrivals", path: "/products?sort=newest" },
    { label: "Offers", path: "/products?offers=true" },
  ];

  const openVani = () => {
    window.dispatchEvent(new Event("vani:open"));
    setMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const query = search.trim();

    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const accountLabel = user?.fullName
    ? user.fullName.trim().split(/\s+/)[0]
    : "Account";

  const badge = (count, color = "bg-blue-600") =>
    count > 0 && (
      <span
        className={`absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full ${color} px-1 text-[10px] font-semibold text-white`}
      >
        {count > 99 ? "99+" : count}
      </span>
    );

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 text-slate-900 shadow-sm shadow-slate-900/[0.02] backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#0A1020]/90 dark:text-white">
      <div className="mx-auto flex h-[68px] w-full max-w-[1500px] min-w-0 items-center justify-between gap-1 px-2 min-[375px]:gap-2 min-[375px]:px-3 sm:h-[76px] sm:gap-4 sm:px-8 lg:px-12">
        {/* BRAND */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex h-14 shrink-0 items-center transition-transform duration-300 hover:scale-105"
        >
          <img
            src={theme === "light" ? lightLogo : darkLogo}
            alt="VayuKart"
            className="h-10 w-auto max-w-[125px] object-contain sm:h-12 sm:max-w-none"
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-7 xl:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              className="group relative py-2 text-[13px] font-medium text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 h-[2px] w-0 rounded-full bg-blue-600 transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        {/* DESKTOP SEARCH */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden max-w-[340px] flex-1 items-center rounded-full border border-slate-200 bg-slate-50 px-4 transition-all focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 md:flex dark:border-white/10 dark:bg-white/5 dark:focus-within:border-blue-500 dark:focus-within:bg-white/10"
        >
          <Search size={17} className="shrink-0 text-slate-400" />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, brands..."
            aria-label="Search products and brands"
            className="w-full bg-transparent px-3 py-3 text-[12px] outline-none placeholder:text-slate-400 dark:text-white"
          />

          <button type="submit" aria-label="Submit search">
            <Search
              size={17}
              className="text-slate-400 transition hover:text-blue-600"
            />
          </button>
        </form>

        {/* DESKTOP ACTIONS */}
        <div className="hidden items-center gap-5 md:flex">
          <button
            onClick={openVani}
            aria-label="Open VANI assistant"
            title="Meet VANI"
            className="rounded-full bg-blue-50 p-2.5 text-blue-600 transition hover:scale-110 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20"
          >
            <Sparkles size={19} />
          </button>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="rounded-full p-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-blue-400"
          >
            {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
          </button>

          {/* WISHLIST */}
          <Link
            to="/wishlist"
            aria-label={`Wishlist with ${wishlistCount} products`}
            title="Wishlist"
            className="relative text-slate-700 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <Heart size={20} />
            {badge(wishlistCount, "bg-rose-500")}
          </Link>

          {/* CART */}
          <Link
            to="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            title="Shopping Cart"
            className="relative text-slate-700 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <ShoppingBag size={21} />
            {badge(cartCount)}
          </Link>
        </div>

        {/* DESKTOP ACCOUNT */}
        {user ? (
          <div className="hidden items-center gap-2 md:flex">
            <Link
              to="/profile"
              title="My Profile"
              className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
            >
              <UserRound
                size={19}
                className="text-blue-600 dark:text-blue-400"
              />
              <span className="max-w-[100px] truncate">{accountLabel}</span>
            </Link>

            <button
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="rounded-full p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <LogOut size={19} />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            title="Sign In"
            className="hidden items-center gap-2 text-sm font-semibold text-slate-700 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 md:flex"
          >
            <UserRound size={20} />
            <span>Sign In</span>
          </Link>
        )}

        {/* MOBILE ACTIONS */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/wishlist"
            aria-label={`Wishlist with ${wishlistCount} products`}
            className="relative rounded-full p-2 text-slate-700 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
          >
            <Heart size={21} />
            {badge(wishlistCount, "bg-rose-500")}
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative rounded-full p-2 text-slate-700 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
          >
            <ShoppingBag size={21} />
            {badge(cartCount)}
          </Link>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2 text-slate-700 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
          >
            {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
          </button>

          <button
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            className="rounded-full p-2 text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-5 md:hidden dark:border-white/10 dark:bg-[#0A1020]">
          {/* MOBILE SEARCH */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="mb-5 flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 dark:border-white/10 dark:bg-white/5"
          >
            <Search size={17} className="text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full bg-transparent px-3 py-3 text-sm outline-none dark:text-white"
            />

            <button type="submit" aria-label="Submit search">
              <Search size={17} className="text-slate-400" />
            </button>
          </form>

          {/* MOBILE NAV LINKS */}
          <nav className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-slate-100 py-4 text-sm font-medium text-slate-700 transition hover:text-blue-600 dark:border-white/5 dark:text-slate-200 dark:hover:text-blue-400"
              >
                {link.label}
                <ChevronRight size={17} className="text-slate-400" />
              </Link>
            ))}
          </nav>

          {/* VANI */}
          <button
            onClick={openVani}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110"
          >
            <Sparkles size={18} />
            Talk to VANI
          </button>

          {/* MOBILE ACCOUNT ACTIONS */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex flex-col items-center gap-2 rounded-xl bg-blue-50 py-4 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                >
                  <UserRound size={20} />
                  <span className="text-[11px]">Profile</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex flex-col items-center gap-2 rounded-xl bg-red-50 py-4 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                >
                  <LogOut size={20} />
                  <span className="text-[11px]">Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex flex-col items-center gap-2 rounded-xl bg-slate-50 py-4 text-slate-600 dark:bg-white/5 dark:text-slate-300"
              >
                <UserRound size={20} />
                <span className="text-[11px]">Sign In</span>
              </Link>
            )}

            <Link
              to="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="relative flex flex-col items-center gap-2 rounded-xl bg-slate-50 py-4 text-slate-600 dark:bg-white/5 dark:text-slate-300"
            >
              <Heart size={20} />
              {badge(wishlistCount, "bg-rose-500")}
              <span className="text-[11px]">Wishlist</span>
            </Link>

            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="relative flex flex-col items-center gap-2 rounded-xl bg-slate-50 py-4 text-slate-600 dark:bg-white/5 dark:text-slate-300"
            >
              <ShoppingBag size={20} />
              {badge(cartCount)}
              <span className="text-[11px]">Cart</span>
            </Link>
          </div>

          {user && (
            <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Signed in as {user.fullName}
            </p>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
