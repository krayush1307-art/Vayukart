import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  Boxes,
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";

import { useTheme } from "../components/ThemeContext";

const API_URL = "https://vayukart-backend.onrender.com/api/products";

const emptyForm = {
  name: "",
  category: "",
  brand: "",
  price: "",
  stock: "",
  image: "",
  description: "",
};

function AdminProducts() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const token = localStorage.getItem("vayukart-token");

  const authConfig = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const colors = {
    page: isDark ? "#0b1120" : "#f5f7fc",
    card: isDark ? "#151f32" : "#ffffff",
    input: isDark ? "#0d1729" : "#f8fafc",
    text: isDark ? "#f8fafc" : "#0f172a",
    muted: isDark ? "#94a3b8" : "#64748b",
    border: isDark ? "#334155" : "#e2e8f0",
    tableHead: isDark ? "#0d1729" : "#f1f5f9",
    hover: isDark ? "#1b2940" : "#f8fafc",
  };

  const cardStyle = {
    backgroundColor: colors.card,
    border: `1px solid ${colors.border}`,
    color: colors.text,
    borderRadius: "18px",
  };

  const inputStyle = {
    width: "100%",
    backgroundColor: colors.input,
    color: colors.text,
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
    padding: "12px 15px",
    outline: "none",
    colorScheme: isDark ? "dark" : "light",
  };

  const mutedStyle = { color: colors.muted };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(`${API_URL}/admin/all`, authConfig);
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = [product.name, product.brand, product.category]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || product.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isActive !== false).length;
  const lowStockProducts = products.filter(
    (p) => p.isActive !== false && Number(p.stock) <= 5,
  ).length;

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      category: product.category || "",
      brand: product.brand || "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      image: product.image || "",
      description: product.description || "",
    });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingProduct(null);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.category.trim() || !form.brand.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      form.stock === "" ||
      Number(form.stock) < 0 ||
      !Number.isInteger(Number(form.stock))
    ) {
      setError("Please enter a valid whole number for stock.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      brand: form.brand.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image.trim(),
      description: form.description.trim(),
    };

    try {
      setSaving(true);
      setError("");

      if (editingProduct) {
        await axios.patch(
          `${API_URL}/admin/${editingProduct.id}`,
          { ...payload, isActive: editingProduct.isActive },
          authConfig,
        );
      } else {
        await axios.post(`${API_URL}/admin`, payload, authConfig);
      }

      setShowModal(false);
      setEditingProduct(null);
      setForm(emptyForm);
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save product. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`,
    );
    if (!confirmed) return;

    try {
      setError("");
      await axios.delete(`${API_URL}/admin/${product.id}`, authConfig);
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete product.");
    }
  };

  const primaryButton = {
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    padding: "12px 19px",
    fontWeight: 600,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: colors.page,
        color: colors.text,
        padding: "clamp(18px, 3vw, 36px)",
        transition: "background-color 200ms ease, color 200ms ease",
      }}
    >
      <div style={{ maxWidth: "1500px", margin: "0 auto" }}>
        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-blue-500">
              VayuKart Administration
            </p>
            <h1
              style={{
                color: colors.text,
                fontSize: "clamp(25px, 3vw, 32px)",
                fontWeight: 800,
              }}
            >
              Products Management
            </h1>
            <p className="mt-2 text-sm" style={mutedStyle}>
              Manage your store inventory, products and stock.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchProducts}
              className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:opacity-80"
              style={{ ...cardStyle, borderRadius: "12px" }}
            >
              <RefreshCw size={17} /> Refresh
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 transition hover:opacity-90"
              style={primaryButton}
            >
              <Plus size={18} /> Add Product
            </button>
          </div>
        </header>

        {error && !showModal && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
            <AlertTriangle size={19} /> {error}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Products"
            value={totalProducts}
            icon={Package}
            color="#3b82f6"
            colors={colors}
            cardStyle={cardStyle}
          />
          <StatCard
            title="Active Products"
            value={activeProducts}
            icon={CheckCircle2}
            color="#22c55e"
            colors={colors}
            cardStyle={cardStyle}
          />
          <StatCard
            title="Low / Out of Stock"
            value={lowStockProducts}
            icon={AlertTriangle}
            color="#f97316"
            colors={colors}
            cardStyle={cardStyle}
          />
        </section>

        {/* Search and Filter */}
        <section
          className="mb-6 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row"
          style={cardStyle}
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2"
              style={mutedStyle}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, brands..."
              style={{ ...inputStyle, paddingLeft: "44px" }}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ ...inputStyle, maxWidth: "240px" }}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </section>

        {/* Product Table */}
        <section
          className="overflow-hidden rounded-2xl border"
          style={cardStyle}
        >
          <div
            className="flex items-center justify-between border-b p-5"
            style={{ borderColor: colors.border }}
          >
            <div>
              <h2 className="font-bold" style={{ color: colors.text }}>
                All Products
              </h2>
              <p className="mt-1 text-xs" style={mutedStyle}>
                {filteredProducts.length} products found
              </p>
            </div>
            <Boxes size={22} color="#3b82f6" />
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
              <RefreshCw
                size={30}
                className="mb-3 animate-spin text-blue-500"
              />
              <p style={mutedStyle}>Loading products...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center p-6 text-center">
              <Package size={45} className="mb-4" style={mutedStyle} />
              <h3 className="font-semibold" style={{ color: colors.text }}>
                No products found
              </h3>
              <p className="mt-2 text-sm" style={mutedStyle}>
                Try changing your search or add a new product.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead
                  style={{
                    backgroundColor: colors.tableHead,
                    color: colors.muted,
                  }}
                >
                  <tr className="text-xs uppercase tracking-wider">
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="border-t transition-colors"
                      style={{ borderColor: colors.border }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = colors.hover)
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "transparent")
                      }
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl"
                            style={{ backgroundColor: colors.input }}
                          >
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-full w-full object-contain"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <ImageIcon size={21} style={mutedStyle} />
                            )}
                          </div>
                          <div>
                            <p
                              className="max-w-[240px] truncate text-sm font-bold"
                              style={{ color: colors.text }}
                            >
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs" style={mutedStyle}>
                              {product.brand}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td
                        className="px-6 py-4 text-sm"
                        style={{ color: colors.muted }}
                      >
                        {product.category}
                      </td>

                      <td
                        className="px-6 py-4 text-sm font-bold"
                        style={{ color: colors.text }}
                      >
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className="text-sm font-bold"
                          style={{
                            color:
                              Number(product.stock) <= 5
                                ? "#f97316"
                                : "#22c55e",
                          }}
                        >
                          {product.stock}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className="rounded-full px-3 py-1 text-xs font-bold"
                          style={{
                            backgroundColor:
                              product.isActive === false
                                ? "rgba(239,68,68,0.12)"
                                : "rgba(34,197,94,0.12)",
                            color:
                              product.isActive === false
                                ? "#ef4444"
                                : "#22c55e",
                          }}
                        >
                          {product.isActive === false ? "Inactive" : "Active"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-500/10"
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            title="Delete product"
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="my-auto w-full max-w-2xl rounded-2xl border p-6 shadow-2xl sm:p-8"
              style={cardStyle}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2
                    className="text-xl font-bold"
                    style={{ color: colors.text }}
                  >
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h2>
                  <p className="mt-1 text-sm" style={mutedStyle}>
                    Enter your product details below.
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl p-2 transition hover:bg-slate-500/10"
                  style={mutedStyle}
                >
                  <X size={21} />
                </button>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Product Name *" colors={colors}>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter product name"
                      style={inputStyle}
                      required
                    />
                  </FormField>

                  <FormField label="Brand *" colors={colors}>
                    <input
                      name="brand"
                      value={form.brand}
                      onChange={handleChange}
                      placeholder="Enter brand"
                      style={inputStyle}
                      required
                    />
                  </FormField>

                  <FormField label="Category *" colors={colors}>
                    <input
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      placeholder="e.g. Electronics"
                      style={inputStyle}
                      required
                    />
                  </FormField>

                  <FormField label="Price (₹) *" colors={colors}>
                    <input
                      type="number"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="Enter price"
                      min="0"
                      step="0.01"
                      style={inputStyle}
                      required
                    />
                  </FormField>

                  <FormField label="Stock Quantity *" colors={colors}>
                    <input
                      type="number"
                      name="stock"
                      value={form.stock}
                      onChange={handleChange}
                      placeholder="Enter stock quantity"
                      min="0"
                      step="1"
                      style={inputStyle}
                      required
                    />
                  </FormField>

                  <FormField label="Product Image URL" colors={colors}>
                    <input
                      name="image"
                      value={form.image}
                      onChange={handleChange}
                      placeholder="Enter image URL or path"
                      style={inputStyle}
                    />
                  </FormField>

                  <div className="sm:col-span-2">
                    <FormField label="Description" colors={colors}>
                      <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Write product description..."
                        rows={4}
                        style={{ ...inputStyle, resize: "none" }}
                      />
                    </FormField>
                  </div>
                </div>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-xl border px-5 py-3 text-sm font-semibold transition hover:opacity-80"
                    style={cardStyle}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                    style={primaryButton}
                  >
                    {saving ? (
                      <>
                        <RefreshCw size={17} className="animate-spin" />{" "}
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={17} />
                        {editingProduct ? "Update Product" : "Save Product"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function StatCard({ title, value, icon: Icon, color, colors, cardStyle }) {
  return (
    <div className="rounded-2xl border p-5" style={cardStyle}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm" style={{ color: colors.muted }}>
            {title}
          </p>
          <h3
            className="mt-3 text-3xl font-extrabold"
            style={{ color: colors.text }}
          >
            {value}
          </h3>
        </div>
        <div
          className="rounded-xl p-3"
          style={{ backgroundColor: `${color}18`, color }}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children, colors }) {
  return (
    <div>
      <label
        className="mb-2 block text-sm font-semibold"
        style={{ color: colors.muted }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export default AdminProducts;
