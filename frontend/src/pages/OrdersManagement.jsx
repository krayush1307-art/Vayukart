import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  RefreshCw,
  Package,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  MapPin,
  Phone,
  Mail,
  UserRound,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  IndianRupee,
  Filter,
  Loader2,
} from "lucide-react";
import { useTheme } from "../components/ThemeContext";

const API_URL = "https://vayukart-backend.onrender.com/api/admin";

const statusStyles = {
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  confirmed: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  shipped: "bg-violet-500/10 text-violet-600 border-violet-500/20",
  delivered: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
};

const statusOptions = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const getToken = () => localStorage.getItem("vayukart-token");

function OrdersManagement() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalOrders: 0,
    totalPages: 1,
    currentPage: 1,
  });

  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await axios.get(`${API_URL}/orders`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
          params: {
            search,
            status,
            page,
            limit: 10,
          },
        });

        setOrders(response.data.orders || []);
        setPagination(response.data.pagination || {});
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load orders. Please try again.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, status, page],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const response = await axios.patch(
        `${API_URL}/orders/${orderId}/status`,
        { orderStatus: newStatus },
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        },
      );

      setOrders((current) =>
        current.map((order) =>
          order._id === orderId ? response.data.order : order,
        ),
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder(response.data.order);
      }

      await fetchOrders(true);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const changeFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  const cardClass = isDark
    ? "bg-[#111B2E] border-white/[0.07]"
    : "bg-white border-slate-200";

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const headingText = isDark ? "text-white" : "text-slate-900";

  const inputClass = isDark
    ? "bg-[#0B1425] border-white/10 text-white placeholder:text-slate-500"
    : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400";

  const statCards = [
    {
      label: "Total Orders",
      value: pagination.totalOrders || 0,
      icon: Package,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Current Page",
      value: page,
      icon: CalendarDays,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      label: "Showing Orders",
      value: orders.length,
      icon: Truck,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
  ];

  return (
    <div className={`min-h-screen ${isDark ? "bg-[#0A1020]" : "bg-[#F5F7FB]"}`}>
      <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div>
              <p
                className={`mb-1 text-xs font-semibold uppercase tracking-[0.2em] ${mutedText}`}
              >
                VayuKart Admin
              </p>
              <h1 className={`text-2xl font-bold sm:text-3xl ${headingText}`}>
                Orders Management
              </h1>
              <p className={`mt-1 text-sm ${mutedText}`}>
                Manage and track all customer orders.
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {statCards.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className={`rounded-2xl border p-5 ${cardClass}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${mutedText}`}>{item.label}</p>
                    <h3 className={`mt-2 text-2xl font-bold ${headingText}`}>
                      {item.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                    <Icon size={22} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Orders Table */}
        <div className={`overflow-hidden rounded-2xl border ${cardClass}`}>
          <div className="flex flex-col gap-4 border-b border-inherit p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className={`text-lg font-bold ${headingText}`}>All Orders</h2>
              <p className={`mt-1 text-sm ${mutedText}`}>
                Search, filter and manage customer orders.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search order or customer..."
                  className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 sm:w-64 ${inputClass}`}
                />
              </div>

              <div className="relative">
                <Filter
                  size={16}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
                <select
                  value={status}
                  onChange={(e) => changeFilter(e.target.value)}
                  className={`w-full appearance-none rounded-xl border py-3 pl-10 pr-9 text-sm capitalize outline-none focus:border-blue-500 sm:w-44 ${inputClass}`}
                >
                  <option value="">All Statuses</option>
                  {statusOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
              {error}
            </div>
          )}

          {loading ? (
            <div
              className={`flex min-h-72 flex-col items-center justify-center ${mutedText}`}
            >
              <Loader2 size={32} className="animate-spin text-blue-500" />
              <p className="mt-4 text-sm">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div
              className={`flex min-h-72 flex-col items-center justify-center px-5 text-center ${mutedText}`}
            >
              <Package size={42} className="mb-4 opacity-40" />
              <h3 className={`text-lg font-semibold ${headingText}`}>
                No orders found
              </h3>
              <p className="mt-2 text-sm">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead
                    className={isDark ? "bg-white/[0.025]" : "bg-slate-50"}
                  >
                    <tr
                      className={`text-xs uppercase tracking-wider ${mutedText}`}
                    >
                      <th className="px-5 py-4 font-semibold">Order ID</th>
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Amount</th>
                      <th className="px-5 py-4 font-semibold">Payment</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody
                    className={`divide-y ${isDark ? "divide-white/[0.06]" : "divide-slate-100"}`}
                  >
                    {orders.map((order) => (
                      <tr
                        key={order._id}
                        className={`transition ${isDark ? "hover:bg-white/[0.025]" : "hover:bg-slate-50"}`}
                      >
                        <td
                          className={`px-5 py-4 text-sm font-semibold ${headingText}`}
                        >
                          #{order.orderId}
                        </td>

                        <td className="px-5 py-4">
                          <p className={`text-sm font-semibold ${headingText}`}>
                            {order.deliveryAddress?.fullName ||
                              order.user?.fullName ||
                              "Customer"}
                          </p>
                          <p className={`mt-1 text-xs ${mutedText}`}>
                            {order.deliveryAddress?.email ||
                              order.user?.email ||
                              "—"}
                          </p>
                        </td>

                        <td className={`px-5 py-4 text-sm ${mutedText}`}>
                          {formatDate(order.createdAt)}
                        </td>

                        <td
                          className={`px-5 py-4 text-sm font-bold ${headingText}`}
                        >
                          {formatPrice(order.totalAmount)}
                        </td>

                        <td className="px-5 py-4">
                          <p
                            className={`text-xs font-semibold uppercase ${headingText}`}
                          >
                            {order.paymentMethod}
                          </p>
                          <p className={`mt-1 text-xs capitalize ${mutedText}`}>
                            {order.paymentStatus}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[order.orderStatus] || ""}`}
                          >
                            {order.orderStatus}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="rounded-lg border border-blue-500/20 p-2.5 text-blue-500 transition hover:bg-blue-500/10"
                            title="View order details"
                          >
                            <Eye size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div
                className={`flex flex-col items-center justify-between gap-4 border-t border-inherit p-5 sm:flex-row ${mutedText}`}
              >
                <p className="text-sm">
                  Showing {orders.length} of {pagination.totalOrders || 0}{" "}
                  orders
                </p>

                <div className="flex items-center gap-3">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className={`rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-30 ${cardClass}`}
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className={`text-sm font-semibold ${headingText}`}>
                    Page {page} of {pagination.totalPages || 1}
                  </span>

                  <button
                    disabled={page >= (pagination.totalPages || 1)}
                    onClick={() => setPage((current) => current + 1)}
                    className={`rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-30 ${cardClass}`}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className={`max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-5 shadow-2xl sm:p-7 ${cardClass}`}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p
                    className={`text-xs uppercase tracking-wider ${mutedText}`}
                  >
                    Order Details
                  </p>
                  <h2 className={`mt-1 text-xl font-bold ${headingText}`}>
                    #{selectedOrder.orderId}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className={`rounded-xl border p-2 ${cardClass} ${mutedText}`}
                >
                  <X size={19} />
                </button>
              </div>

              {/* Customer Details */}
              <div className={`mb-5 rounded-xl border p-4 ${cardClass}`}>
                <h3 className={`mb-4 font-semibold ${headingText}`}>
                  Customer & Delivery
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex gap-3">
                    <UserRound size={17} className="shrink-0 text-blue-500" />
                    <div>
                      <p className={`text-xs ${mutedText}`}>Customer</p>
                      <p className={`mt-1 text-sm ${headingText}`}>
                        {selectedOrder.deliveryAddress?.fullName}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Phone size={17} className="shrink-0 text-blue-500" />
                    <div>
                      <p className={`text-xs ${mutedText}`}>Phone</p>
                      <p className={`mt-1 text-sm ${headingText}`}>
                        {selectedOrder.deliveryAddress?.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Mail size={17} className="shrink-0 text-blue-500" />
                    <div>
                      <p className={`text-xs ${mutedText}`}>Email</p>
                      <p className={`mt-1 break-all text-sm ${headingText}`}>
                        {selectedOrder.deliveryAddress?.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <MapPin size={17} className="shrink-0 text-blue-500" />
                    <div>
                      <p className={`text-xs ${mutedText}`}>Address</p>
                      <p className={`mt-1 text-sm ${headingText}`}>
                        {[
                          selectedOrder.deliveryAddress?.address,
                          selectedOrder.deliveryAddress?.city,
                          selectedOrder.deliveryAddress?.state,
                          selectedOrder.deliveryAddress?.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className={`mb-5 rounded-xl border p-4 ${cardClass}`}>
                <h3 className={`mb-4 font-semibold ${headingText}`}>
                  Ordered Items
                </h3>

                <div className="space-y-4">
                  {selectedOrder.items?.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg ${isDark ? "bg-white/5" : "bg-slate-100"}`}
                      >
                        {item.image ? (
                          <img
                            src={
                              item.image.startsWith("http")
                                ? item.image
                                : `https://vayukart-backend.onrender.com${item.image}`
                            }
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Package size={20} className={mutedText} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-semibold ${headingText}`}
                        >
                          {item.name}
                        </p>
                        <p className={`mt-1 text-xs ${mutedText}`}>
                          Qty: {item.quantity}
                        </p>
                      </div>

                      <p className={`text-sm font-semibold ${headingText}`}>
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div
                  className={`mt-5 space-y-2 border-t pt-4 ${isDark ? "border-white/10" : "border-slate-200"}`}
                >
                  <div className={`flex justify-between text-sm ${mutedText}`}>
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  <div className={`flex justify-between text-sm ${mutedText}`}>
                    <span>Delivery Charge</span>
                    <span>{formatPrice(selectedOrder.deliveryCharge)}</span>
                  </div>
                  <div
                    className={`flex justify-between border-t pt-3 font-bold ${headingText} ${isDark ? "border-white/10" : "border-slate-200"}`}
                  >
                    <span>Total Amount</span>
                    <span>{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Payment & Status */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className={`rounded-xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedText}`}>Payment Method</p>
                  <p className={`mt-2 font-semibold uppercase ${headingText}`}>
                    {selectedOrder.paymentMethod}
                  </p>
                  <p className={`mt-1 text-sm capitalize ${mutedText}`}>
                    {selectedOrder.paymentStatus}
                  </p>
                </div>

                <div className={`rounded-xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedText}`}>Order Date</p>
                  <p className={`mt-2 font-semibold ${headingText}`}>
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
              </div>

              {/* Update Status */}
              <div className={`mt-5 rounded-xl border p-4 ${cardClass}`}>
                <label
                  className={`mb-3 block text-sm font-semibold ${headingText}`}
                >
                  Update Order Status
                </label>

                <select
                  value={selectedOrder.orderStatus}
                  disabled={
                    updatingId === selectedOrder._id ||
                    ["delivered", "cancelled"].includes(
                      selectedOrder.orderStatus,
                    )
                  }
                  onChange={(e) =>
                    updateStatus(selectedOrder._id, e.target.value)
                  }
                  className={`w-full rounded-xl border px-4 py-3 text-sm capitalize outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${inputClass}`}
                >
                  {statusOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {updatingId === selectedOrder._id && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-blue-500">
                    <Loader2 size={14} className="animate-spin" />
                    Updating order...
                  </p>
                )}

                {["delivered", "cancelled"].includes(
                  selectedOrder.orderStatus,
                ) && (
                  <p className={`mt-2 text-xs ${mutedText}`}>
                    This order has reached a final status and cannot be changed.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default OrdersManagement;
