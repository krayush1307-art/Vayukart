import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  Loader2,
  UserRound,
} from "lucide-react";

import { useTheme } from "../../components/ThemeContext";

const API_URL = "https://vayukart-backend.onrender.com/api/admin";

const getToken = () => localStorage.getItem("vayukart-token");

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

function CustomersManagement() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalCustomers: 0,
    totalPages: 1,
    currentPage: 1,
  });
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const fetchCustomers = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await axios.get(`${API_URL}/customers`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
          params: {
            search,
            page,
            limit: 10,
          },
        });

        setCustomers(response.data.customers || []);
        setPagination(
          response.data.pagination || {
            totalCustomers: 0,
            totalPages: 1,
            currentPage: 1,
          },
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load customers. Please try again.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, page],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  const cardClass = isDark
    ? "bg-[#111B2E] border-white/[0.07]"
    : "bg-white border-slate-200";

  const headingText = isDark ? "text-white" : "text-slate-900";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const inputClass = isDark
    ? "bg-[#0B1425] border-white/10 text-white placeholder:text-slate-500"
    : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400";

  const activeCustomers = customers.filter(
    (customer) => customer.isActive,
  ).length;

  const inactiveCustomers = customers.length - activeCustomers;

  const statCards = [
    {
      label: "Total Customers",
      value: pagination.totalCustomers || 0,
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Active (Current Page)",
      value: activeCustomers,
      icon: UserCheck,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Inactive (Current Page)",
      value: inactiveCustomers,
      icon: UserX,
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className={`min-h-screen ${isDark ? "bg-[#0A1020]" : "bg-[#F5F7FB]"}`}>
      <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p
              className={`mb-1 text-xs font-semibold uppercase tracking-[0.2em] ${mutedText}`}
            >
              VayuKart Admin
            </p>
            <h1 className={`text-2xl font-bold sm:text-3xl ${headingText}`}>
              Customers Management
            </h1>
            <p className={`mt-1 text-sm ${mutedText}`}>
              View and manage your registered customers.
            </p>
          </div>

          <button
            onClick={() => fetchCustomers(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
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

        {/* Customer Table */}
        <div className={`overflow-hidden rounded-2xl border ${cardClass}`}>
          <div className="flex flex-col gap-4 border-b border-inherit p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className={`text-lg font-bold ${headingText}`}>
                All Customers
              </h2>
              <p className={`mt-1 text-sm ${mutedText}`}>
                Search and view registered customer information.
              </p>
            </div>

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
                placeholder="Search name, email or phone..."
                className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 sm:w-72 ${inputClass}`}
              />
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
              <p className="mt-4 text-sm">Loading customers...</p>
            </div>
          ) : customers.length === 0 ? (
            <div
              className={`flex min-h-72 flex-col items-center justify-center px-5 text-center ${mutedText}`}
            >
              <Users size={42} className="mb-4 opacity-40" />
              <h3 className={`text-lg font-semibold ${headingText}`}>
                No customers found
              </h3>
              <p className="mt-2 text-sm">Try changing your search.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left">
                  <thead
                    className={isDark ? "bg-white/[0.025]" : "bg-slate-50"}
                  >
                    <tr
                      className={`text-xs uppercase tracking-wider ${mutedText}`}
                    >
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Phone</th>
                      <th className="px-5 py-4 font-semibold">Joined</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody
                    className={`divide-y ${isDark ? "divide-white/[0.06]" : "divide-slate-100"}`}
                  >
                    {customers.map((customer) => (
                      <tr
                        key={customer._id}
                        className={`transition ${isDark ? "hover:bg-white/[0.025]" : "hover:bg-slate-50"}`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${isDark ? "bg-blue-500/10 text-blue-400" : "bg-blue-50 text-blue-600"}`}
                            >
                              {customer.fullName?.charAt(0)?.toUpperCase() ||
                                "U"}
                            </div>

                            <div>
                              <p
                                className={`text-sm font-semibold ${headingText}`}
                              >
                                {customer.fullName}
                              </p>
                              <p className={`mt-1 text-xs ${mutedText}`}>
                                {customer.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className={`px-5 py-4 text-sm ${mutedText}`}>
                          {customer.phone || "—"}
                        </td>

                        <td className={`px-5 py-4 text-sm ${mutedText}`}>
                          {formatDate(customer.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${customer.isActive ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" : "border-red-500/20 bg-red-500/10 text-red-500"}`}
                          >
                            {customer.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            className="rounded-lg border border-blue-500/20 p-2.5 text-blue-500 transition hover:bg-blue-500/10"
                            title="View customer details"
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
                  Showing {customers.length} of {pagination.totalCustomers || 0}{" "}
                  customers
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

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          onClick={() => setSelectedCustomer(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${cardClass}`}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className={`text-xs uppercase tracking-wider ${mutedText}`}>
                  Customer Details
                </p>
                <h2 className={`mt-1 text-xl font-bold ${headingText}`}>
                  {selectedCustomer.fullName}
                </h2>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className={`rounded-xl border p-2 ${cardClass} ${mutedText}`}
              >
                <X size={19} />
              </button>
            </div>

            <div className="mb-5 flex items-center gap-4">
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold ${isDark ? "bg-blue-500/10 text-blue-400" : "bg-blue-50 text-blue-600"}`}
              >
                {selectedCustomer.fullName?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div>
                <p className={`font-semibold ${headingText}`}>
                  {selectedCustomer.fullName}
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${selectedCustomer.isActive ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" : "border-red-500/20 bg-red-500/10 text-red-500"}`}
                >
                  {selectedCustomer.isActive
                    ? "Active Account"
                    : "Inactive Account"}
                </span>
              </div>
            </div>

            <div className={`space-y-4 rounded-xl border p-4 ${cardClass}`}>
              <div className="flex items-start gap-3">
                <Mail size={18} className="mt-0.5 text-blue-500" />
                <div>
                  <p className={`text-xs ${mutedText}`}>Email Address</p>
                  <p className={`mt-1 break-all text-sm ${headingText}`}>
                    {selectedCustomer.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={18} className="mt-0.5 text-blue-500" />
                <div>
                  <p className={`text-xs ${mutedText}`}>Phone Number</p>
                  <p className={`mt-1 text-sm ${headingText}`}>
                    {selectedCustomer.phone || "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays size={18} className="mt-0.5 text-blue-500" />
                <div>
                  <p className={`text-xs ${mutedText}`}>Registration Date</p>
                  <p className={`mt-1 text-sm ${headingText}`}>
                    {formatDate(selectedCustomer.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserRound size={18} className="mt-0.5 text-blue-500" />
                <div>
                  <p className={`text-xs ${mutedText}`}>Account ID</p>
                  <p className={`mt-1 break-all text-xs ${headingText}`}>
                    {selectedCustomer._id}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Close Details
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default CustomersManagement;
