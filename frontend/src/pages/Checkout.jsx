import { useState } from "react";
import { Link } from "react-router-dom";
import LocationPicker from "../components/LocationPicker";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  User,
  Home,
  CreditCard,
  Wallet,
  ShieldCheck,
  Truck,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  Globe,
} from "lucide-react";

import { useTheme } from "../components/ThemeContext";
import { useCart } from "../components/CartContext";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

function Checkout() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const { cartItems, cartTotal, clearCart } = useCart();

  const navigate = useNavigate();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    landmark: "",
  });

  const [errors, setErrors] = useState({});
  const [selectedLocation, setSelectedLocation] = useState(null);

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);

    const address = location.address || {};

    const streetAddress = [
      address.house_number,
      address.road,
      address.neighbourhood,
      address.suburb,
      address.residential,
    ]
      .filter(Boolean)
      .join(", ");

    const city =
      address.city ||
      address.town ||
      address.village ||
      address.municipality ||
      address.county ||
      "";

    const state = INDIAN_STATES.includes(address.state) ? address.state : "";

    const pincode = /^\d{6}$/.test(address.postcode || "")
      ? address.postcode
      : "";

    setFormData((current) => ({
      ...current,
      ...(streetAddress ? { address: streetAddress } : {}),
      ...(city ? { city } : {}),
      ...(state ? { state } : {}),
      ...(pincode ? { pincode } : {}),
    }));

    setErrors((current) => ({
      ...current,
      address: "",
      city: "",
      state: "",
      pincode: "",
    }));
  };
  const deliveryCharge = cartTotal >= 999 || cartTotal === 0 ? 0 : 49;
  const grandTotal = cartTotal + deliveryCharge;

  const heading = isDark ? "text-white" : "text-slate-900";
  const muted = isDark ? "text-slate-400" : "text-slate-500";

  const surface = isDark
    ? "border-white/10 bg-[#111A2D]"
    : "border-slate-200 bg-white";

  const inputStyle = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 ${
    isDark
      ? "border-white/10 bg-[#0A1020] text-white placeholder:text-slate-500"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
  }`;

  const formatPrice = (price) => `₹${Number(price).toLocaleString("en-IN")}`;

  // Input validation and sanitization
  const handleChange = (event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "phone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    if (name === "fullName" || name === "city") {
      updatedValue = value.replace(/[^\p{L}\s.'-]/gu, "");
    }

    setFormData((current) => ({
      ...current,
      [name]: updatedValue,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    const namePattern = /^[\p{L}][\p{L}\s.'-]*$/u;
    const cityPattern = /^[\p{L}][\p{L}\s.'-]*$/u;

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    } else if (
      formData.fullName.trim().length < 3 ||
      !namePattern.test(formData.fullName.trim())
    ) {
      newErrors.fullName = "Enter a valid full name.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.pincode.trim()) {
      newErrors.pincode = "PIN code is required.";
    } else if (!/^[1-9]\d{5}$/.test(formData.pincode)) {
      newErrors.pincode = "Enter a valid 6-digit Indian PIN code.";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Full address is required.";
    } else if (formData.address.trim().length < 10) {
      newErrors.address = "Please enter a more complete address.";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required.";
    } else if (!cityPattern.test(formData.city.trim())) {
      newErrors.city = "Enter a valid city name.";
    }

    if (!formData.state) {
      newErrors.state = "Please select your state or union territory.";
    }
    if (!selectedLocation) {
      newErrors.location = "Please select your delivery location on the map.";
    }
    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async (event) => {
    if (isPlacingOrder) return;
    event.preventDefault();

    if (!validateForm()) return;

    if (paymentMethod !== "cod") {
      alert(
        "Online payment is not available yet. Please select Cash on Delivery.",
      );
      return;
    }

    if (!cartItems.length) {
      alert("Your cart is empty.");
      navigate("/cart");
      return;
    }
    setIsPlacingOrder(true);
    try {
      const token = localStorage.getItem("vayukart-token");

      if (!token) {
        alert("Please login before placing your order.");
        navigate("/login");
        return;
      }

      const orderPayload = {
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),

        deliveryAddress: {
          fullName: formData.fullName.trim(),
          phone: formData.phone,
          email: formData.email,
          address: formData.address.trim(),
          city: formData.city.trim(),
          state: formData.state,
          pincode: formData.pincode,
          landmark: formData.landmark,
        },

        location: {
          latitude: selectedLocation.lat,
          longitude: selectedLocation.lon,
        },

        paymentMethod: "cod",
      };

      const response = await axios.post(
        "https://vayukart-backend.onrender.com/api/orders",
        orderPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.data.success || !response.data.order) {
        throw new Error("Order could not be placed.");
      }

      const placedOrder = response.data.order;

      clearCart();

      alert(
        `Order placed successfully!\n\nOrder ID: ${placedOrder.orderId}\nTotal: ₹${placedOrder.totalAmount.toLocaleString("en-IN")}`,
      );

      navigate("/profile");
    } catch (error) {
      console.error("Order placement error:", error);

      const message =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong while placing your order.";

      alert(message);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Reusable input component
  const renderInput = (name, label, placeholder, icon, options = {}) => (
    <div>
      <label
        htmlFor={name}
        className={`mb-2 block text-sm font-medium ${heading}`}
      >
        {label}
      </label>

      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </span>

        <input
          id={name}
          name={name}
          type={options.type || "text"}
          inputMode={options.inputMode}
          maxLength={options.maxLength}
          autoComplete={options.autoComplete}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className={`${inputStyle} pl-10 ${
            errors[name] ? "border-red-500 focus:border-red-500" : ""
          }`}
        />
      </div>

      {errors[name] && (
        <p className="mt-1.5 text-xs text-red-500">{errors[name]}</p>
      )}
    </div>
  );

  if (cartItems.length === 0) {
    return (
      <main
        className={`flex min-h-[70vh] items-center justify-center px-5 ${
          isDark ? "bg-[#0A1020]" : "bg-[#F8FAFD]"
        }`}
      >
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/10">
            <Home size={35} className="text-blue-500" />
          </div>

          <h1 className={`text-2xl font-bold ${heading}`}>
            Your cart is empty
          </h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Add some products before proceeding to checkout.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Explore Products
            <ArrowRight size={17} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`min-h-screen px-5 py-10 transition-colors duration-300 sm:px-8 lg:px-10 ${
        isDark ? "bg-[#0A1020]" : "bg-[#F8FAFD]"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        {/* PAGE HEADING */}
        <div className="mb-9">
          <Link
            to="/cart"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-blue-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Cart
          </Link>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            Almost there
          </p>

          <h1 className={`mt-3 text-3xl font-bold sm:text-4xl ${heading}`}>
            Checkout
          </h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Complete your delivery details and review your order.
          </p>
        </div>

        {/* PROGRESS */}
        <div className="mb-9 flex flex-wrap items-center gap-3 text-sm">
          <span className="flex items-center gap-2 font-semibold text-blue-500">
            <CheckCircle2 size={18} />
            Delivery
          </span>

          <span className={muted}>—</span>

          <span className={`flex items-center gap-2 ${muted}`}>
            <CreditCard size={17} />
            Payment
          </span>

          <span className={muted}>—</span>

          <span className={muted}>Review</span>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          noValidate
          className="grid items-start gap-8 lg:grid-cols-[1fr_380px]"
        >
          {/* LEFT SIDE */}
          <div className="space-y-7">
            {/* DELIVERY ADDRESS */}
            <section className={`rounded-2xl border p-6 sm:p-8 ${surface}`}>
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10">
                  <MapPin className="text-blue-500" size={21} />
                </div>

                <div>
                  <h2 className={`text-lg font-bold ${heading}`}>
                    Delivery Address
                  </h2>

                  <p className={`mt-1 text-xs ${muted}`}>
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {renderInput(
                  "fullName",
                  "Full Name *",
                  "Enter your full name",
                  <User size={17} />,
                  { autoComplete: "name" },
                )}

                {renderInput(
                  "phone",
                  "Mobile Number *",
                  "10-digit mobile number",
                  <Phone size={17} />,
                  {
                    inputMode: "numeric",
                    maxLength: 10,
                    autoComplete: "tel-national",
                  },
                )}

                {renderInput(
                  "email",
                  "Email Address",
                  "your@email.com",
                  <Mail size={17} />,
                  {
                    type: "email",
                    autoComplete: "email",
                  },
                )}

                {renderInput(
                  "pincode",
                  "PIN Code *",
                  "6-digit PIN code",
                  <MapPin size={17} />,
                  {
                    inputMode: "numeric",
                    maxLength: 6,
                    autoComplete: "postal-code",
                  },
                )}

                {/* COUNTRY */}
                <div>
                  <label
                    className={`mb-2 block text-sm font-medium ${heading}`}
                  >
                    Country
                  </label>

                  <div className="relative">
                    <Globe
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      value="India"
                      disabled
                      className={`${inputStyle} cursor-not-allowed pl-10 opacity-80`}
                    />
                  </div>
                </div>

                {/* STATE DROPDOWN */}
                <div>
                  <label
                    htmlFor="state"
                    className={`mb-2 block text-sm font-medium ${heading}`}
                  >
                    State / Union Territory *
                  </label>

                  <select
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={`${inputStyle} ${
                      !formData.state ? "text-slate-400" : ""
                    } ${errors.state ? "border-red-500" : ""}`}
                  >
                    <option value="">Select your state</option>

                    {INDIAN_STATES.map((state) => (
                      <option
                        key={state}
                        value={state}
                        className={isDark ? "bg-[#111A2D]" : "bg-white"}
                      >
                        {state}
                      </option>
                    ))}
                  </select>

                  {errors.state && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.state}
                    </p>
                  )}
                </div>

                {renderInput(
                  "city",
                  "City *",
                  "Enter your city",
                  <MapPin size={17} />,
                  { autoComplete: "address-level2" },
                )}

                {renderInput(
                  "address",
                  "Full Address *",
                  "House no., street, area, locality",
                  <Home size={17} />,
                  { autoComplete: "street-address" },
                )}

                <div className="sm:col-span-2">
                  {renderInput(
                    "landmark",
                    "Landmark (Optional)",
                    "Nearby landmark",
                    <MapPin size={17} />,
                  )}
                </div>
              </div>

              {/* LOCATION PICKER - NEXT STEP */}

              {/* DELIVERY LOCATION MAP */}
              <div
                className={`mt-7 rounded-2xl border p-4 sm:p-5 ${
                  isDark
                    ? "border-blue-400/20 bg-[#0A1020]"
                    : "border-blue-100 bg-blue-50/40"
                }`}
              >
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
                    <MapPin size={21} className="text-blue-500" />
                  </div>

                  <div>
                    <h3 className={`text-sm font-bold ${heading}`}>
                      Pin Your Delivery Location
                    </h3>

                    <p className={`mt-1 text-xs ${muted}`}>
                      Search, use GPS or select your location directly on the
                      map.
                    </p>
                  </div>
                </div>

                <LocationPicker onLocationSelect={handleLocationSelect} />
                {errors.location && (
                  <p className="mt-3 text-xs text-red-500">{errors.location}</p>
                )}
                {selectedLocation && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                    <CheckCircle2
                      size={18}
                      className="mt-0.5 shrink-0 text-emerald-500"
                    />

                    <div>
                      <p className="text-sm font-semibold text-emerald-600">
                        Delivery location selected
                      </p>

                      <p className={`mt-1 text-xs ${muted}`}>
                        Your selected map coordinates are saved in this checkout
                        session.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* PAYMENT METHOD */}
            <section className={`rounded-2xl border p-6 sm:p-8 ${surface}`}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10">
                  <CreditCard className="text-blue-500" size={21} />
                </div>

                <div>
                  <h2 className={`text-lg font-bold ${heading}`}>
                    Payment Method
                  </h2>

                  <p className={`mt-1 text-xs ${muted}`}>
                    Select how you want to pay.
                  </p>
                </div>
              </div>

              {/* COD */}
              <label
                className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                  paymentMethod === "cod"
                    ? "border-blue-500 bg-blue-500/5"
                    : isDark
                      ? "border-white/10"
                      : "border-slate-200"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="h-4 w-4 accent-blue-600"
                />

                <Wallet size={23} className="text-blue-500" />

                <div className="flex-1">
                  <p className={`text-sm font-semibold ${heading}`}>
                    Cash on Delivery
                  </p>

                  <p className={`mt-1 text-xs ${muted}`}>
                    Pay when your order arrives.
                  </p>
                </div>

                <CheckCircle2
                  size={19}
                  className={
                    paymentMethod === "cod"
                      ? "text-blue-500"
                      : "text-transparent"
                  }
                />
              </label>

              {/* PREPAID */}
              <label
                className={`mt-4 flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                  paymentMethod === "online"
                    ? "border-blue-500 bg-blue-500/5"
                    : isDark
                      ? "border-white/10"
                      : "border-slate-200"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="h-4 w-4 accent-blue-600"
                />

                <CreditCard size={23} className="text-blue-500" />

                <div className="flex-1">
                  <p className={`text-sm font-semibold ${heading}`}>
                    Pay Online Now
                  </p>

                  <p className={`mt-1 text-xs ${muted}`}>
                    UPI, Debit/Credit Cards and Net Banking
                  </p>
                </div>

                <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-500">
                  Gateway Pending
                </span>
              </label>

              <p className={`mt-4 text-xs ${muted}`}>
                Online payment will be activated after secure payment gateway
                integration.
              </p>
            </section>
          </div>

          {/* RIGHT SIDE - ORDER SUMMARY */}
          <aside
            className={`rounded-2xl border p-6 lg:sticky lg:top-24 ${surface}`}
          >
            <h2 className={`text-lg font-bold ${heading}`}>Order Summary</h2>

            <p className={`mt-1 text-xs ${muted}`}>
              {cartItems.length} products · Review your items
            </p>

            <div className="my-6 max-h-72 space-y-4 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg p-1 ${
                      isDark
                        ? "bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.75)_0%,_rgba(23,36,61,1)_72%)]"
                        : "bg-[radial-gradient(ellipse_at_center,_rgba(147,197,253,0.75)_0%,_rgba(239,246,255,1)_72%)]"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-xs font-semibold ${heading}`}>
                      {item.name}
                    </p>

                    <p className={`mt-1 text-xs ${muted}`}>
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className={`shrink-0 text-xs font-semibold ${heading}`}>
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div
              className={`space-y-4 border-t pt-5 ${
                isDark ? "border-white/10" : "border-slate-100"
              }`}
            >
              <div className="flex justify-between text-sm">
                <span className={muted}>Subtotal</span>

                <span className={`font-semibold ${heading}`}>
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className={muted}>Delivery</span>

                <span className="font-semibold text-emerald-500">
                  {deliveryCharge === 0 ? "FREE" : formatPrice(deliveryCharge)}
                </span>
              </div>

              <div className="flex justify-between border-t pt-4">
                <span className={`font-bold ${heading}`}>Total Amount</span>

                <span className="text-xl font-bold text-blue-500">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPlacingOrder}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPlacingOrder
                ? "Placing Your Order..."
                : paymentMethod === "cod"
                  ? "Place Order"
                  : "Continue to Payment"}

              {!isPlacingOrder && <ArrowRight size={17} />}
            </button>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-blue-500" />

                <span className={`text-xs ${muted}`}>Secure order process</span>
              </div>

              <div className="flex items-center gap-2">
                <Truck size={17} className="text-blue-500" />

                <span className={`text-xs ${muted}`}>
                  Reliable delivery experience
                </span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default Checkout;
