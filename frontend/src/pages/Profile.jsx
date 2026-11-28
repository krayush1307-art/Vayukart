import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";

import {
  UserRound,
  Package,
  MapPin,
  Heart,
  Settings,
  LogOut,
  ShoppingBag,
  ArrowRight,
  Mail,
  Phone,
  ShieldCheck,
  Pencil,
  Camera,
  Sparkles,
  ChevronRight,
  Menu,
  X,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Truck,
  CreditCard,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../components/AuthContext";
import { useCart } from "../components/CartContext";
import { useWishlist } from "../components/WishlistContext";
import { useTheme } from "../components/ThemeContext";

function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { theme } = useTheme();

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Profile");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Orders
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const isDark = theme === "dark";

  const initials = (user?.fullName || "VK")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const menuItems = [
    { label: "Profile", icon: UserRound },
    { label: "My Orders", icon: Package },
    { label: "Saved Addresses", icon: MapPin, comingSoon: true },
    { label: "Wishlist", icon: Heart, action: () => navigate("/wishlist") },
    { label: "Account Settings", icon: Settings },
  ];

  const stats = [
    {
      label: "Cart Items",
      value: cartCount,
      icon: ShoppingBag,
      color: "blue",
      action: () => navigate("/cart"),
    },
    {
      label: "Wishlist Items",
      value: wishlistCount,
      icon: Heart,
      color: "rose",
      action: () => navigate("/wishlist"),
    },
    {
      label: "Total Orders",
      value: orders.length,
      icon: Package,
      color: "green",
      action: () => setActiveTab("My Orders"),
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    rose: "bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400",
    green:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  };

  // Fetch orders when My Orders is opened
  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      setOrdersError("");

      const token = localStorage.getItem("vayukart-token");

      if (!token) {
        throw new Error("Please login to view your orders.");
      }

      const response = await axios.get(
        "https://vayukart-backend.onrender.com/api/orders/my-orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setOrders(response.data.orders || []);
    } catch (error) {
      setOrdersError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load your orders.",
      );
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "My Orders") {
      fetchOrders();
    }
  }, [activeTab]);

  const openEditProfile = () => {
    setFormData({
      fullName: user?.fullName || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });

    setSuccessMessage("");
    setErrorMessage("");
    setActiveTab("Account Settings");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      setFormData((prev) => ({
        ...prev,
        phone: value.replace(/\D/g, "").slice(0, 10),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    const cleanName = formData.fullName.trim().replace(/\s+/g, " ");
    const cleanEmail = formData.email.trim().toLowerCase();
    const cleanPhone = formData.phone.trim();

    if (!/^[\p{L}][\p{L}\s.'-]{2,79}$/u.test(cleanName)) {
      setErrorMessage("Please enter a valid full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSaving(true);

      await updateProfile({
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
      });

      setSuccessMessage("Your profile has been updated successfully!");

      setTimeout(() => {
        setSuccessMessage("");
        setActiveTab("Profile");
      }, 1400);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to update your profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      fullName: user?.fullName || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });

    setErrorMessage("");
    setSuccessMessage("");
    setActiveTab("Profile");
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleMenuClick = (item) => {
    setMobileMenuOpen(false);

    if (item.action) {
      item.action();
      return;
    }

    if (item.label === "Account Settings") {
      openEditProfile();
      return;
    }

    setActiveTab(item.label);
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-[#0D1728] dark:text-white dark:placeholder:text-slate-500";

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const getStatusStyle = (status) => {
    const styles = {
      pending:
        "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
      confirmed:
        "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
      shipped:
        "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
      delivered:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
      cancelled:
        "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    };

    return (
      styles[status?.toLowerCase()] ||
      "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
    );
  };

  return (
    <main className="min-h-screen bg-[#F5F7FC] px-4 py-6 text-slate-900 transition-colors duration-300 sm:px-6 lg:px-8 dark:bg-[#090F1D] dark:text-white">
      <div className="mx-auto max-w-[1500px]">
        {/* PAGE HEADER */}
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">
              VayuKart / Account
            </p>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              My Account
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage your account and shopping experience.
            </p>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 md:hidden dark:border-white/10 dark:bg-[#151F32] dark:text-white"
            aria-label="Toggle account menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className="grid items-start gap-6 md:grid-cols-[245px_minmax(0,1fr)] xl:grid-cols-[265px_minmax(0,1fr)]">
          {/* SIDEBAR */}
          <aside
            className={`${
              mobileMenuOpen ? "block" : "hidden"
            } md:sticky md:top-28 md:block`}
          >
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#111B2D]">
              <div className="px-3 pb-5 pt-2">
                <h2 className="text-lg font-bold">My Account</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Manage your account and orders
                </p>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.label;

                  return (
                    <button
                      key={item.label}
                      onClick={() => handleMenuClick(item)}
                      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all duration-200 ${
                        active
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                      }`}
                    >
                      <Icon size={19} />
                      <span className="flex-1">{item.label}</span>

                      {item.comingSoon && (
                        <span className="text-[9px] text-slate-400">SOON</span>
                      )}

                      {active && <ChevronRight size={16} />}
                    </button>
                  );
                })}
              </nav>

              <div className="my-4 border-t border-slate-100 dark:border-white/10" />

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <LogOut size={19} />
                Logout
              </button>

              <div className="relative mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-4 text-white">
                <div className="absolute -right-7 -top-7 h-24 w-24 rounded-full bg-white/10 blur-xl" />

                <div className="relative">
                  <ShoppingBag size={27} />
                  <p className="mt-4 text-sm font-bold">Shop Smarter</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-blue-100">
                    Discover products with VayuKart.
                  </p>

                  <button
                    onClick={() => navigate("/products")}
                    className="mt-4 flex items-center gap-2 text-xs font-bold"
                  >
                    Explore Products <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <section className="min-w-0">
            {/* PROFILE DASHBOARD */}
            {activeTab === "Profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                {/* PROFILE HERO */}
                <div className="relative overflow-hidden rounded-3xl border border-blue-200/60 bg-gradient-to-br from-[#DCEAFF] via-[#C9DDFF] to-[#A8C8FF] p-6 sm:p-8 dark:border-blue-500/30 dark:from-[#102B59] dark:via-[#123C80] dark:to-[#0E1D3B]">
                  <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border-[35px] border-white/20 dark:border-blue-400/10" />

                  <div className="pointer-events-none absolute -right-5 bottom-[-100px] h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />

                  <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                    <div className="relative w-fit shrink-0">
                      <div className="flex h-28 w-28 items-center justify-center rounded-full border-[5px] border-white bg-gradient-to-br from-blue-500 to-blue-800 text-3xl font-bold text-white shadow-xl shadow-blue-900/20 dark:border-blue-300/40 sm:h-32 sm:w-32 sm:text-4xl">
                        {initials}
                      </div>

                      <div className="absolute bottom-0 right-0 rounded-full border-4 border-[#C9DDFF] bg-white p-2 text-blue-600 dark:border-[#123C80] dark:bg-[#172F54] dark:text-blue-300">
                        <Camera size={16} />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-2xl font-extrabold tracking-tight text-[#102B59] dark:text-white sm:text-3xl">
                          {user?.fullName || "Customer"}
                        </h2>

                        <ShieldCheck
                          size={23}
                          className="fill-blue-600 text-white dark:fill-blue-400 dark:text-[#102B59]"
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#29466F] dark:text-blue-100">
                        <span className="flex items-center gap-2">
                          <Mail size={16} />
                          <span className="break-all">{user?.email}</span>
                        </span>

                        <span className="flex items-center gap-2">
                          <Phone size={16} />
                          {user?.phone || "Phone not available"}
                        </span>
                      </div>

                      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-amber-100/80 px-3 py-1.5 text-xs font-bold text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
                        <ShieldCheck size={14} />
                        Verified Account
                      </div>
                    </div>

                    <button
                      onClick={openEditProfile}
                      className="flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/70 bg-white/80 px-4 py-3 text-xs font-bold text-blue-900 shadow-sm transition hover:bg-white dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                    >
                      <Pencil size={15} />
                      Edit Profile
                    </button>
                  </div>
                </div>

                {/* STATS */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <button
                        key={stat.label}
                        onClick={stat.action}
                        className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 dark:border-white/10 dark:bg-[#141F33] dark:hover:border-blue-500/30"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`rounded-2xl p-4 ${colorStyles[stat.color]}`}
                          >
                            <Icon size={25} />
                          </div>

                          <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              {stat.label}
                            </p>
                            <p className="mt-1 text-2xl font-extrabold">
                              {stat.value}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-full border border-slate-200 p-2 text-slate-400 transition group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-600 dark:border-white/10 dark:group-hover:border-blue-500/30 dark:group-hover:bg-blue-500/10 dark:group-hover:text-blue-400">
                          <ArrowRight size={17} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* LOWER DASHBOARD */}
                <div className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#141F33]">
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold">Personal Information</h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Your registered account details
                        </p>
                      </div>

                      <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                        <UserRound size={19} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          label: "Full Name",
                          value: user?.fullName,
                          icon: UserRound,
                        },
                        {
                          label: "Email Address",
                          value: user?.email,
                          icon: Mail,
                        },
                        {
                          label: "Mobile Number",
                          value: user?.phone,
                          icon: Phone,
                        },
                        {
                          label: "Account Type",
                          value: user?.role || "Customer",
                          icon: ShieldCheck,
                        },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <div
                            key={item.label}
                            className="flex items-center gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 dark:border-white/5"
                          >
                            <div className="rounded-xl bg-slate-100 p-2.5 text-slate-500 dark:bg-white/5 dark:text-slate-300">
                              <Icon size={17} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] text-slate-400">
                                {item.label}
                              </p>
                              <p className="mt-1 break-all text-sm font-semibold">
                                {item.value || "Not provided"}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#141F33]">
                    <h3 className="font-bold">Quick Actions</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Your shopping shortcuts
                    </p>

                    <div className="mt-5 space-y-3">
                      {[
                        {
                          label: "Explore Products",
                          description: "Discover something new",
                          icon: ShoppingBag,
                          action: () => navigate("/products"),
                        },
                        {
                          label: "View Wishlist",
                          description: `${wishlistCount} saved items`,
                          icon: Heart,
                          action: () => navigate("/wishlist"),
                        },
                        {
                          label: "Open Cart",
                          description: `${cartCount} items in your cart`,
                          icon: Package,
                          action: () => navigate("/cart"),
                        },
                        {
                          label: "My Orders",
                          description: `${orders.length} orders placed`,
                          icon: Truck,
                          action: () => setActiveTab("My Orders"),
                        },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.label}
                            onClick={item.action}
                            className="group flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-blue-200 hover:bg-blue-50/60 dark:border-white/5 dark:hover:border-blue-500/20 dark:hover:bg-blue-500/5"
                          >
                            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                              <Icon size={19} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold">{item.label}</p>
                              <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                                {item.description}
                              </p>
                            </div>

                            <ArrowRight
                              size={16}
                              className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                            />
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 p-4 text-white">
                      <div className="flex items-center gap-2">
                        <Sparkles size={18} />
                        <p className="text-sm font-bold">Meet VANI</p>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-blue-100">
                        Your smart shopping companion. More AI features coming
                        soon.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* MY ORDERS */}
            {activeTab === "My Orders" && (
              <motion.div
                key="my-orders"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight">
                      My Orders
                    </h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Track and manage your VayuKart purchases.
                    </p>
                  </div>

                  <button
                    onClick={fetchOrders}
                    disabled={ordersLoading}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50 dark:border-white/10 dark:bg-[#141F33] dark:hover:border-blue-500/30 dark:hover:text-blue-400"
                  >
                    <RefreshCw
                      size={15}
                      className={ordersLoading ? "animate-spin" : ""}
                    />
                    Refresh Orders
                  </button>
                </div>

                {/* ORDER LOADING */}
                {ordersLoading && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#141F33]">
                    <LoaderCircle
                      size={36}
                      className="animate-spin text-blue-600"
                    />
                    <p className="mt-4 text-sm font-semibold">
                      Loading your orders...
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Fetching your purchase history.
                    </p>
                  </div>
                )}

                {/* ORDER ERROR */}
                {!ordersLoading && ordersError && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/20 dark:bg-rose-500/10">
                    <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                      <AlertCircle size={22} />
                      <p className="text-sm font-bold">Unable to load orders</p>
                    </div>

                    <p className="mt-3 text-sm text-rose-700 dark:text-rose-300">
                      {ordersError}
                    </p>

                    <button
                      onClick={fetchOrders}
                      className="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-rose-700"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {/* EMPTY ORDERS */}
                {!ordersLoading && !ordersError && orders.length === 0 && (
                  <div className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#141F33]">
                    <div className="rounded-3xl bg-blue-50 p-6 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      <Package size={42} />
                    </div>

                    <h3 className="mt-6 text-xl font-bold">No orders yet</h3>

                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                      Your orders will appear here once you make your first
                      purchase. Discover something you love today!
                    </p>

                    <button
                      onClick={() => navigate("/products")}
                      className="mt-7 flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                      Start Shopping <ArrowRight size={17} />
                    </button>
                  </div>
                )}

                {/* ORDER LIST */}
                {!ordersLoading && !ordersError && orders.length > 0 && (
                  <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#141F33]">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Total Orders
                        </p>
                        <p className="mt-2 text-3xl font-extrabold">
                          {orders.length}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#141F33]">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Total Purchase Value
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                          {formatPrice(
                            orders.reduce(
                              (sum, order) =>
                                sum + Number(order.totalAmount || 0),
                              0,
                            ),
                          )}
                        </p>
                      </div>
                    </div>

                    {orders.map((order) => (
                      <div
                        key={order._id}
                        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg hover:shadow-blue-900/5 dark:border-white/10 dark:bg-[#141F33]"
                      >
                        {/* ORDER HEADER */}
                        <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/80 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:bg-white/[0.02] sm:p-6">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Order ID
                              </span>
                              <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                                {order.orderId}
                              </span>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1.5">
                                <CalendarDays size={14} />
                                {formatDate(order.createdAt)}
                              </span>

                              <span className="flex items-center gap-1.5">
                                <ShoppingBag size={14} />
                                {order.items?.length || 0} Products
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${getStatusStyle(order.orderStatus)}`}
                            >
                              {order.orderStatus}
                            </span>

                            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                              {order.paymentMethod === "cod"
                                ? "Cash on Delivery"
                                : "Online"}
                            </span>
                          </div>
                        </div>

                        {/* ORDER PRODUCTS */}
                        <div className="space-y-4 p-5 sm:p-6">
                          {order.items?.map((item, index) => (
                            <div
                              key={`${order._id}-${item.productId}-${index}`}
                              className="flex flex-col gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 dark:border-white/5 sm:flex-row sm:items-center"
                            >
                              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-100 p-2 dark:bg-[#0D1728]">
                                <Package size={30} className="text-slate-400" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-bold">
                                  {item.name}
                                </h3>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  {item.brand} · {item.category}
                                </p>

                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                  Quantity: {item.quantity}
                                </p>
                              </div>

                              <div className="text-left sm:text-right">
                                <p className="text-sm font-extrabold">
                                  {formatPrice(
                                    Number(item.price) * Number(item.quantity),
                                  )}
                                </p>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  {formatPrice(item.price)} each
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* ORDER FOOTER */}
                        <div className="grid gap-5 border-t border-slate-100 bg-slate-50/70 p-5 dark:border-white/5 dark:bg-white/[0.02] sm:grid-cols-[1fr_auto] sm:items-end sm:p-6">
                          <div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                              <MapPin size={15} className="text-blue-500" />
                              Delivery Address
                            </div>

                            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                              {order.deliveryAddress?.address},{" "}
                              {order.deliveryAddress?.city},{" "}
                              {order.deliveryAddress?.state} -{" "}
                              {order.deliveryAddress?.pincode}
                            </p>

                            <p className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <CreditCard size={14} />
                              Payment: {order.paymentStatus || "pending"}
                            </p>
                          </div>

                          <div className="sm:min-w-[190px]">
                            <div className="flex justify-between gap-6 text-xs text-slate-500 dark:text-slate-400">
                              <span>Subtotal</span>
                              <span>{formatPrice(order.subtotal)}</span>
                            </div>

                            <div className="mt-2 flex justify-between gap-6 text-xs text-slate-500 dark:text-slate-400">
                              <span>Delivery</span>
                              <span>
                                {Number(order.deliveryCharge) === 0
                                  ? "FREE"
                                  : formatPrice(order.deliveryCharge)}
                              </span>
                            </div>

                            <div className="mt-3 flex justify-between gap-6 border-t border-slate-200 pt-3 dark:border-white/10">
                              <span className="text-sm font-bold">
                                Total Amount
                              </span>
                              <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                                {formatPrice(order.totalAmount)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* EDIT PROFILE */}
            {activeTab === "Account Settings" && (
              <motion.div
                key="edit-profile"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#141F33]"
              >
                <div className="border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white p-6 sm:p-8 dark:border-white/5 dark:from-[#152A49] dark:to-[#141F33]">
                  <button
                    onClick={handleCancelEdit}
                    className="mb-5 flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    <ArrowLeft size={16} />
                    Back to Profile
                  </button>

                  <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-blue-100 p-4 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                      <UserRound size={27} />
                    </div>

                    <div>
                      <h2 className="text-2xl font-extrabold tracking-tight">
                        Edit Profile
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Update your personal account information.
                      </p>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-6 p-6 sm:p-8"
                >
                  {successMessage && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                      <CheckCircle2 size={19} />
                      {successMessage}
                    </div>
                  )}

                  {errorMessage && (
                    <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400">
                      <AlertCircle size={19} />
                      {errorMessage}
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-semibold">Full Name</label>
                    <div className="relative">
                      <UserRound
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="Enter your full name"
                        maxLength={80}
                        autoComplete="name"
                        className={`${inputClass} pl-11`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email address"
                        autoComplete="email"
                        className={`${inputClass} pl-11`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="10-digit mobile number"
                        inputMode="numeric"
                        maxLength={10}
                        autoComplete="tel"
                        className={`${inputClass} pl-11`}
                        required
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      Enter a valid 10-digit Indian mobile number.
                    </p>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-500/15 dark:bg-blue-500/5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-blue-800 dark:text-blue-300">
                      <ShieldCheck size={18} />
                      Account Security
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-blue-700/80 dark:text-blue-200/70">
                      Your password and account permissions cannot be changed
                      through this form.
                    </p>
                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end dark:border-white/10">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={saving}
                      className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <>
                          <LoaderCircle size={18} className="animate-spin" />
                          Saving Changes...
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* SAVED ADDRESSES */}
            {activeTab === "Saved Addresses" && (
              <motion.div
                key="saved-addresses"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#141F33]"
              >
                <div className="rounded-3xl bg-blue-50 p-5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <MapPin size={35} />
                </div>

                <h2 className="mt-6 text-2xl font-bold">Saved Addresses</h2>

                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Saved address management will be available in a future update.
                </p>

                <span className="mt-5 rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                  Coming Soon
                </span>

                <button
                  onClick={() => setActiveTab("Profile")}
                  className="mt-7 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Back to Profile <ArrowRight size={16} />
                </button>
              </motion.div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default Profile;
