import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Wallet,
  RefreshCw,
  TrendingUp,
  CreditCard,
  Banknote,
  Package,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { useTheme } from "../../components/ThemeContext";

const API_URL = "https://vayukart-backend.onrender.com/api/admin";

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const Analytics = () => {
  const { theme } = useTheme();
  const darkMode = theme === "dark";

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = localStorage.getItem("vayukart-token");

      const response = await axios.get(`${API_URL}/analytics`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.data.success) {
        throw new Error("Unable to load analytics.");
      }

      setAnalytics(response.data);
    } catch (err) {
      console.error("Analytics fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load analytics.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const cardClass = darkMode
    ? "bg-[#111827] border-[#263449] text-white"
    : "bg-white border-slate-200 text-slate-900";

  const mutedClass = darkMode ? "text-slate-400" : "text-slate-500";

  const sectionClass = darkMode
    ? "bg-[#111827] border-[#263449]"
    : "bg-white border-slate-200";

  const summary = analytics?.summary || {};

  const statCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      detail: "Non-cancelled orders",
      icon: IndianRupee,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders || 0,
      detail: "All order statuses",
      icon: ShoppingBag,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      title: "Total Customers",
      value: summary.totalCustomers || 0,
      detail: "Registered customers",
      icon: Users,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Paid Revenue",
      value: formatCurrency(summary.paidRevenue),
      detail: "Payments marked paid",
      icon: Wallet,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  ];

  const monthlySales = analytics?.monthlySales || [];
  const maxRevenue = Math.max(...monthlySales.map((item) => item.revenue), 1);

  const paymentBreakdown = analytics?.paymentBreakdown || [];
  const topProducts = analytics?.topProducts || [];
  const customerGrowth = analytics?.customerGrowth || [];
  const orderStatuses = analytics?.orderStatuses || {};

  const statusItems = [
    { label: "Pending", value: orderStatuses.pending || 0 },
    { label: "Confirmed", value: orderStatuses.confirmed || 0 },
    { label: "Shipped", value: orderStatuses.shipped || 0 },
    { label: "Delivered", value: orderStatuses.delivered || 0 },
    { label: "Cancelled", value: orderStatuses.cancelled || 0 },
  ];

  const totalPayments = paymentBreakdown.reduce(
    (sum, item) => sum + item.orders,
    0,
  );

  const totalGrowth = customerGrowth.reduce(
    (sum, item) => sum + item.customers,
    0,
  );

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-[#0B1220]" : "bg-[#F5F7FB]"}`}
      >
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-blue-500" size={35} />
          <p className={mutedClass}>Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`min-h-screen p-6 md:p-8 ${darkMode ? "bg-[#0B1220] text-white" : "bg-[#F5F7FB] text-slate-900"}`}
      >
        <div className="max-w-xl mx-auto mt-20 text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={42} />
          <h2 className="text-xl font-bold mb-2">Analytics unavailable</h2>
          <p className={mutedClass}>{error}</p>
          <button
            onClick={() => fetchAnalytics()}
            className="mt-5 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen p-5 md:p-8 ${
        darkMode ? "bg-[#0B1220] text-white" : "bg-[#F5F7FB] text-slate-900"
      }`}
    >
      <div className="max-w-[1500px] mx-auto space-y-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-blue-500 text-sm font-semibold mb-1">
              BUSINESS OVERVIEW
            </p>
            <h1 className="text-2xl md:text-3xl font-bold">
              Analytics Dashboard
            </h1>
            <p className={`text-sm mt-1 ${mutedClass}`}>
              Monitor sales, orders and customer performance.
            </p>
          </div>

          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-semibold text-sm transition ${
              darkMode
                ? "bg-[#111827] border-[#263449] hover:bg-[#1B2940]"
                : "bg-white border-slate-200 hover:bg-slate-50"
            }`}
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className={`rounded-2xl border p-5 ${cardClass}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`text-sm ${mutedClass}`}>{card.title}</p>
                    <h2 className="text-2xl font-bold mt-2 break-all">
                      {card.value}
                    </h2>
                  </div>

                  <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <p className={`text-xs mt-4 ${mutedClass}`}>{card.detail}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Revenue Chart */}
        <div className={`rounded-2xl border p-5 md:p-6 ${sectionClass}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
              <TrendingUp size={21} />
            </div>
            <div>
              <h2 className="font-bold text-lg">Monthly Revenue</h2>
              <p className={`text-xs ${mutedClass}`}>
                Last six months performance
              </p>
            </div>
          </div>

          <div className="h-64 flex items-end gap-3 sm:gap-6 border-b border-l border-slate-500/20 px-2">
            {monthlySales.map((item, index) => (
              <div
                key={`${item.year}-${item.month}`}
                className="flex-1 h-full flex flex-col justify-end items-center gap-2"
              >
                <span className={`text-[10px] sm:text-xs ${mutedClass}`}>
                  {formatCurrency(item.revenue)}
                </span>

                <motion.div
                  initial={{ height: 0 }}
                  animate={{
                    height: `${Math.max(
                      (item.revenue / maxRevenue) * 75,
                      item.revenue > 0 ? 4 : 0,
                    )}%`,
                  }}
                  transition={{ duration: 0.7, delay: index * 0.08 }}
                  className="w-full max-w-[65px] rounded-t-lg bg-gradient-to-t from-blue-700 to-blue-400"
                  title={`${item.label}: ${formatCurrency(item.revenue)}`}
                />

                <span className={`text-xs ${mutedClass}`}>{item.label}</span>
              </div>
            ))}
          </div>

          {monthlySales.every((item) => item.revenue === 0) && (
            <p className={`text-center text-sm mt-4 ${mutedClass}`}>
              No revenue recorded in this period.
            </p>
          )}
        </div>

        {/* Payment and Order Status */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className={`rounded-2xl border p-5 md:p-6 ${sectionClass}`}>
            <div className="flex items-center gap-3 mb-6">
              <CreditCard className="text-blue-500" size={22} />
              <div>
                <h2 className="font-bold text-lg">Payment Breakdown</h2>
                <p className={`text-xs ${mutedClass}`}>
                  COD and online payments
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {paymentBreakdown.length === 0 ? (
                <p className={mutedClass}>No payment data available.</p>
              ) : (
                paymentBreakdown.map((item) => {
                  const percentage = totalPayments
                    ? (item.orders / totalPayments) * 100
                    : 0;

                  return (
                    <div key={item._id}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-semibold uppercase">
                          {item._id === "cod" ? "Cash on Delivery" : "Online"}
                        </span>
                        <span className={mutedClass}>{item.orders} orders</span>
                      </div>

                      <div className="h-3 rounded-full bg-slate-500/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <p className={`text-xs mt-2 ${mutedClass}`}>
                        {formatCurrency(item.amount)} · {percentage.toFixed(1)}%
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            <div
              className={`mt-6 pt-4 border-t ${darkMode ? "border-slate-700" : "border-slate-200"}`}
            >
              <div className="flex justify-between">
                <span className={mutedClass}>Pending payments</span>
                <strong>{formatCurrency(summary.pendingPayments)}</strong>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 md:p-6 ${sectionClass}`}>
            <div className="flex items-center gap-3 mb-6">
              <Package className="text-violet-500" size={22} />
              <div>
                <h2 className="font-bold text-lg">Order Status</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Current order distribution
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {statusItems.map((item) => {
                const percentage = summary.totalOrders
                  ? (item.value / summary.totalOrders) * 100
                  : 0;

                return (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-2">
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>

                    <div className="h-2.5 rounded-full bg-slate-500/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top Products and Customer Growth */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className={`rounded-2xl border p-5 md:p-6 ${sectionClass}`}>
            <div className="flex items-center gap-3 mb-6">
              <Banknote className="text-emerald-500" size={22} />
              <div>
                <h2 className="font-bold text-lg">Top Selling Products</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Ranked by quantity sold
                </p>
              </div>
            </div>

            {topProducts.length === 0 ? (
              <p className={mutedClass}>No product sales available.</p>
            ) : (
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div
                    key={product._id}
                    className={`flex items-center justify-between gap-3 pb-4 border-b last:border-0 ${
                      darkMode ? "border-slate-700" : "border-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
                        {index + 1}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">
                          {product.name}
                        </p>
                        <p className={`text-xs ${mutedClass}`}>
                          {product.brand} · {product.category}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm">
                        {formatCurrency(product.revenue)}
                      </p>
                      <p className={`text-xs ${mutedClass}`}>
                        {product.quantitySold} sold
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`rounded-2xl border p-5 md:p-6 ${sectionClass}`}>
            <div className="flex items-center gap-3 mb-6">
              <Users className="text-emerald-500" size={22} />
              <div>
                <h2 className="font-bold text-lg">Customer Growth</h2>
                <p className={`text-xs ${mutedClass}`}>
                  New registrations in last six months
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-5">
              <div>
                <p className={`text-xs ${mutedClass}`}>
                  New customers in this period
                </p>
                <h3 className="text-3xl font-bold mt-1">{totalGrowth}</h3>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                <Users size={25} />
              </div>
            </div>

            <div className="space-y-4">
              {customerGrowth.map((item) => {
                const maxCustomers = Math.max(
                  ...customerGrowth.map((month) => month.customers),
                  1,
                );

                return (
                  <div key={`${item.year}-${item.month}`}>
                    <div className="flex justify-between text-sm mb-2">
                      <span className={mutedClass}>{item.label}</span>
                      <strong>{item.customers}</strong>
                    </div>

                    <div className="h-2.5 rounded-full bg-slate-500/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{
                          width: `${(item.customers / maxCustomers) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className={`text-center text-xs pb-3 ${mutedClass}`}>
          Analytics powered by VayuKart database
        </p>
      </div>
    </div>
  );
};

export default Analytics;
