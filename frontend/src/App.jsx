import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import { ThemeProvider } from "./components/ThemeContext";
import { CartProvider } from "./components/CartContext";
import { WishlistProvider } from "./components/WishlistContext";
import { AuthProvider } from "./components/AuthContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import VaniAssistant from "./components/VaniAssistant";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";

import AdminDashboard from "./pages/AdminDashboard";
import OrdersManagement from "./pages/OrdersManagement";
import AdminProducts from "./pages/AdminProducts";
import CustomersManagement from "./pages/admin/CustomersManagement";
import Analytics from "./pages/admin/Analytics";
import Settings from "./pages/admin/Settings";

function AppContent() {
  const location = useLocation();

  const isAdminPage = location.pathname.startsWith("/admin");
  const isAuthPage = ["/login", "/signup"].includes(location.pathname);

  return (
    <>
      <ScrollToTop />

      <div className="min-h-screen w-full min-w-0 overflow-x-clip">
        {!isAuthPage && !isAdminPage && <Navbar />}

        <Routes>
          {/* Customer Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<OrdersManagement />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="customers" element={<CustomersManagement />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Fallback */}
          <Route path="*" element={<Home />} />
        </Routes>

        {!isAuthPage && !isAdminPage && <Footer />}

        {!isAuthPage && !isAdminPage && <VaniAssistant />}
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <CartProvider>
          <WishlistProvider>
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </WishlistProvider>
        </CartProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
