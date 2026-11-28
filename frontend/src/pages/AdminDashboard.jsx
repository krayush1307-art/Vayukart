import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Package,
  Users,
  Bell,
  Search,
  RefreshCw,
  TrendingUp,
  IndianRupee,
  ShoppingCart,
  UserRound,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
  Sun,
  Moon,
  CalendarDays,
  CreditCard,
  Wallet,
} from "lucide-react";

import { useAuth } from "../components/AuthContext";
import { useTheme } from "../components/ThemeContext";

const API_URL = "https://vayukart-backend.onrender.com/api/admin";

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const statusStyles = {
  pending: "bg-amber-500/10 text-amber-600",
  confirmed: "bg-blue-500/10 text-blue-600",
  shipped: "bg-violet-500/10 text-violet-600",
  delivered: "bg-emerald-500/10 text-emerald-600",
  cancelled: "bg-red-500/10 text-red-600",
};

function AdminDashboard() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("vayukart-token");

      const response = await axios.get(`${API_URL}/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStats(response.data.stats);
      setRecentOrders(response.data.recentOrders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const cardClass = isDark
    ? "border border-slate-800 bg-[#111B2E]"
    : "border border-slate-200 bg-white";

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const statCards = [
    {
      title: "Sales Value",
      value: formatCurrency(stats?.salesValue),
      icon: TrendingUp,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      note: "Excluding cancelled orders",
    },
    {
      title: "Collected Payments",
      value: formatCurrency(stats?.collectedPayments),
      icon: Wallet,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      note: "Successfully paid orders",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingCart,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      note: "All order records",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      icon: UserRound,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      note: "Registered customers",
    },
  ];

  const orderStatuses = [
    {
      label: "Pending",
      value: stats?.orderStatuses?.pending ?? 0,
      icon: Clock3,
      color: "bg-amber-500",
      text: "text-amber-500",
    },
    {
      label: "Confirmed",
      value: stats?.orderStatuses?.confirmed ?? 0,
      icon: CheckCircle2,
      color: "bg-blue-500",
      text: "text-blue-500",
    },
    {
      label: "Shipped",
      value: stats?.orderStatuses?.shipped ?? 0,
      icon: Truck,
      color: "bg-violet-500",
      text: "text-violet-500",
    },
    {
      label: "Delivered",
      value: stats?.orderStatuses?.delivered ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-500",
      text: "text-emerald-500",
    },
    {
      label: "Cancelled",
      value: stats?.orderStatuses?.cancelled ?? 0,
      icon: XCircle,
      color: "bg-red-500",
      text: "text-red-500",
    },
  ];

  const totalStatusOrders = orderStatuses.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return (
    <div
      className={`min-h-screen ${
        isDark ? "bg-[#080F1E] text-white" : "bg-[#F5F7FB] text-slate-900"
      }`}
    >
      {/* Topbar */}
      <header
        className={`sticky top-0 z-30 flex h-[82px] items-center justify-between border-b px-4 sm:px-7 lg:px-10 ${
          isDark
            ? "border-slate-800 bg-[#080F1E]/90"
            : "border-slate-200 bg-white/90"
        } backdrop-blur-xl`}
      >
        <div>
          <h2 className="text-lg font-bold sm:text-xl">Overview</h2>
          <p className={`hidden text-xs sm:block ${mutedText}`}>
            Welcome back, {user?.fullName?.split(" ")[0] || "Admin"}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className={`hidden items-center gap-2 rounded-xl border px-3 py-2 md:flex ${
              isDark ? "border-slate-700" : "border-slate-200"
            }`}
          >
            <Search size={16} className={mutedText} />
            <span className={`text-xs ${mutedText}`}>Admin workspace</span>
          </div>

          <button
            onClick={toggleTheme}
            className={`rounded-xl border p-2.5 transition ${
              isDark
                ? "border-slate-700 text-amber-400 hover:bg-slate-800"
                : "border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
            title="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className={`rounded-xl border p-2.5 transition ${
              isDark
                ? "border-slate-700 hover:bg-slate-800"
                : "border-slate-200 hover:bg-slate-100"
            }`}
            title="Refresh dashboard"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>

          <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white sm:flex">
            {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 lg:px-10">
        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[2px] text-blue-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Store Overview
            </p>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Dashboard Overview
            </h1>

            <p className={`mt-2 text-sm ${mutedText}`}>
              Monitor your store's performance and recent activity.
            </p>
          </div>

          <div
            className={`flex w-fit items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${cardClass}`}
          >
            <CalendarDays size={15} className="text-blue-500" />
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-500">{error}</p>

            <button
              onClick={fetchDashboard}
              className="w-fit rounded-lg bg-red-500 px-4 py-2 text-xs font-bold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
                className={`rounded-2xl p-5 shadow-sm ${cardClass}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`text-sm font-medium ${mutedText}`}>
                      {item.title}
                    </p>

                    <h3 className="mt-3 text-2xl font-black tracking-tight">
                      {loading && !stats ? "—" : item.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <p className={`mt-4 text-[11px] ${mutedText}`}>{item.note}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Financial Summary */}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className={`rounded-2xl p-5 sm:p-6 ${cardClass}`}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-500">
                <CreditCard size={21} />
              </div>

              <div>
                <p className={`text-xs ${mutedText}`}>Collected Payments</p>
                <h3 className="mt-1 text-xl font-bold">
                  {loading && !stats
                    ? "—"
                    : formatCurrency(stats?.collectedPayments)}
                </h3>
              </div>
            </div>

            <p className={`mt-4 text-xs ${mutedText}`}>
              Amount received from orders marked as paid.
            </p>
          </div>

          <div className={`rounded-2xl p-5 sm:p-6 ${cardClass}`}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-500/10 p-3 text-amber-500">
                <IndianRupee size={21} />
              </div>

              <div>
                <p className={`text-xs ${mutedText}`}>Pending COD Amount</p>
                <h3 className="mt-1 text-xl font-bold">
                  {loading && !stats
                    ? "—"
                    : formatCurrency(stats?.pendingCODAmount)}
                </h3>
              </div>
            </div>

            <p className={`mt-4 text-xs ${mutedText}`}>
              COD payments not yet marked as collected.
            </p>
          </div>
        </div>

        {/* Orders and Catalogue */}
        <div className="mt-6 grid gap-6 xl:grid-cols-3">
          {/* Order Status */}
          <section
            className={`rounded-2xl p-5 sm:p-6 xl:col-span-2 ${cardClass}`}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-bold">Order Overview</h3>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  Current order status distribution
                </p>
              </div>

              <ShoppingBag size={20} className="text-blue-500" />
            </div>

            <div className="space-y-5">
              {orderStatuses.map((item) => {
                const Icon = item.icon;

                const percentage = totalStatusOrders
                  ? (item.value / totalStatusOrders) * 100
                  : 0;

                return (
                  <div key={item.label}>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon size={16} className={item.text} />
                        <span className="text-sm font-medium">
                          {item.label}
                        </span>
                      </div>

                      <span className={`text-sm font-bold ${mutedText}`}>
                        {item.value}
                      </span>
                    </div>

                    <div
                      className={`h-2 overflow-hidden rounded-full ${
                        isDark ? "bg-slate-800" : "bg-slate-100"
                      }`}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.7 }}
                        className={`h-full rounded-full ${item.color}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Store Summary */}
          <section className={`rounded-2xl p-5 sm:p-6 ${cardClass}`}>
            <h3 className="font-bold">Store Summary</h3>

            <p className={`mt-1 text-xs ${mutedText}`}>
              Your current catalogue and order activity
            </p>

            <div className="mt-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                    <Package size={19} />
                  </div>
                  <span className={`text-sm ${mutedText}`}>Products</span>
                </div>

                <span className="font-bold">
                  {loading && !stats ? "—" : (stats?.totalProducts ?? 0)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-500">
                    <Users size={19} />
                  </div>
                  <span className={`text-sm ${mutedText}`}>Customers</span>
                </div>

                <span className="font-bold">
                  {loading && !stats ? "—" : (stats?.totalCustomers ?? 0)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-500">
                    <ShoppingCart size={19} />
                  </div>
                  <span className={`text-sm ${mutedText}`}>Active Orders</span>
                </div>

                <span className="font-bold">
                  {loading && !stats ? "—" : (stats?.activeOrders ?? 0)}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Recent Orders */}
        <section className={`mt-6 overflow-hidden rounded-2xl ${cardClass}`}>
          <div className="flex flex-col justify-between gap-3 border-b border-slate-700/10 p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h3 className="font-bold">Recent Orders</h3>
              <p className={`mt-1 text-xs ${mutedText}`}>
                Latest customer purchases
              </p>
            </div>

            <span className="w-fit rounded-lg bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-500">
              Latest 6 orders
            </span>
          </div>

          {loading && !stats ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className={`h-12 animate-pulse rounded-xl ${
                    isDark ? "bg-slate-800" : "bg-slate-100"
                  }`}
                />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <ShoppingBag size={35} className={`mx-auto ${mutedText}`} />

              <p className="mt-3 font-semibold">No orders yet</p>

              <p className={`mt-1 text-xs ${mutedText}`}>
                New customer orders will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr
                    className={`text-[11px] uppercase tracking-wider ${mutedText}`}
                  >
                    <th className="px-6 py-4 font-semibold">Order ID</th>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Payment</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className={`border-t ${
                        isDark ? "border-slate-800" : "border-slate-100"
                      }`}
                    >
                      <td className="px-6 py-4 text-xs font-bold text-blue-500">
                        {order.orderId}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold">
                          {order.user?.fullName || "Unknown customer"}
                        </p>
                        <p className={`mt-1 text-[11px] ${mutedText}`}>
                          {order.user?.email || "Customer unavailable"}
                        </p>
                      </td>

                      <td className={`px-6 py-4 text-xs ${mutedText}`}>
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-6 py-4 text-sm font-bold">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td
                        className={`px-6 py-4 text-xs capitalize ${mutedText}`}
                      >
                        {order.paymentMethod} · {order.paymentStatus}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${
                            statusStyles[order.orderStatus] ||
                            "bg-slate-500/10 text-slate-500"
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className={`mt-8 pb-4 text-center text-xs ${mutedText}`}>
          © {new Date().getFullYear()} VayuKart Admin. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

export default AdminDashboard;
