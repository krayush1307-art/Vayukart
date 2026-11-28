import { useState } from "react";
import axios from "axios";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
} from "lucide-react";

import loginHero3d from "../assets/login-hero-3d.png";
import loginHero3dDark from "../assets/login-hero-3d-dark.png";
import { useTheme } from "../components/ThemeContext";
import logoLight from "../assets/vayukart-logo-light.jpg";
import logoDark from "../assets/vayukart-logo-dark.jpg";
import { useAuth } from "../components/AuthContext";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Login() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const { login } = useAuth();
  const heading = isDark ? "text-white" : "text-slate-900";
  const muted = isDark ? "text-slate-300" : "text-slate-600";

  const inputStyle = `w-full rounded-xl border py-3.5 pl-12 pr-4 text-sm outline-none transition duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 ${
    isDark
      ? "border-white/15 bg-[#111C30] text-white placeholder:text-slate-400"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
  }`;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));

    setMessage("");
    setMessageType("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    const newErrors = {};
    const email = formData.email.trim().toLowerCase();

    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8 || formData.password.length > 128) {
      newErrors.password = "Password must contain 8 to 128 characters.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);

    try {
      const response = await axios.post(
        "https://vayukart-backend.onrender.com/api/auth/login",
        {
          email,
          password: formData.password,
        },
      );

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid response received from server.");
      }

      login(token, user);
      setMessage("Login successful! Redirecting...");
      setMessageType("success");

      navigate(location.state?.from?.pathname || "/", {
        replace: true,
      });
    } catch (error) {
      console.error("Login error:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Unable to connect to the server. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className={`min-h-screen w-full overflow-x-hidden px-3 py-6 transition-colors duration-300 sm:px-6 sm:py-8 lg:px-8 lg:py-10 ${
        isDark ? "bg-[#050C1B]" : "bg-[#F1F5FB]"
      }`}
    >
      <div className="relative mx-auto grid w-full max-w-[1480px] grid-cols-1 overflow-hidden rounded-2xl shadow-2xl sm:rounded-[30px] lg:grid-cols-2">
        {/* LEFT BRAND SECTION */}
        <section
          className={`relative flex min-h-[620px] flex-col justify-between overflow-hidden p-6 transition-colors duration-300 sm:p-10 lg:min-h-[680px] lg:p-12 ${
            isDark ? "bg-[#041122] text-white" : "bg-[#E4F0FF] text-slate-900"
          }`}
        >
          <div
            className={`pointer-events-none absolute -right-10 top-1/3 h-80 w-80 rounded-full blur-[100px] ${
              isDark ? "bg-cyan-500/20" : "bg-blue-400/25"
            }`}
          />

          <div className="pointer-events-none absolute bottom-16 right-0 top-16 z-0 hidden w-[56%] items-center justify-end sm:flex">
            <div className="relative h-full w-full">
              <img
                src={isDark ? loginHero3d : loginHero3dDark}
                alt="VayuKart 3D Shopping Experience"
                className="h-full w-full object-contain object-right"
              />

              <div
                className={`absolute inset-y-0 left-0 w-24 bg-gradient-to-r ${
                  isDark
                    ? "from-[#041122] to-transparent"
                    : "from-[#E4F0FF] to-transparent"
                }`}
              />

              <div
                className={`absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t ${
                  isDark
                    ? "from-[#041122] to-transparent"
                    : "from-[#E4F0FF] to-transparent"
                }`}
              />
            </div>
          </div>

          <div className="relative z-10">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-md ${
                isDark
                  ? "border-cyan-300/20 bg-[#031126]/60"
                  : "border-blue-400/30 bg-white/80"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isDark
                    ? "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                    : "bg-blue-600"
                }`}
              />
              <span
                className={`text-[10px] font-bold uppercase tracking-[0.18em] sm:text-xs ${
                  isDark ? "text-cyan-200" : "text-blue-700"
                }`}
              >
                Smart Shopping Experience
              </span>
            </div>
          </div>

          <div className="relative z-10 my-auto max-w-[280px] py-8 xl:max-w-[310px]">
            <h1
              className={`text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl xl:text-[40px] ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              <span className="whitespace-nowrap">
                Your Voice Is <br />
                the Key.
              </span>

              <span
                className={`mt-2 block bg-clip-text text-transparent ${
                  isDark
                    ? "bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-400"
                    : "bg-gradient-to-r from-blue-600 via-sky-600 to-blue-700"
                }`}
              >
                Shop Smart <br />
                with VANI.
              </span>
            </h1>

            <p
              className={`mt-4 text-sm leading-6 ${
                isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Discover a smarter way to shop with voice-powered convenience and
              a seamless shopping experience.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <div
                className={`h-[3px] w-14 rounded-full ${isDark ? "bg-cyan-400" : "bg-blue-600"}`}
              />
              <div
                className={`h-[3px] w-7 rounded-full ${isDark ? "bg-sky-400/60" : "bg-blue-400/60"}`}
              />
              <div
                className={`h-[3px] w-3 rounded-full ${isDark ? "bg-white/30" : "bg-blue-300"}`}
              />
            </div>
          </div>

          <div
            className={`relative z-10 grid grid-cols-3 divide-x border-t pt-5 ${
              isDark
                ? "divide-white/25 border-white/25"
                : "divide-blue-300/60 border-blue-300/60"
            }`}
          >
            <div className="flex items-center gap-2 pr-2 sm:gap-3 sm:pr-4">
              <ShieldCheck
                size={22}
                className={
                  isDark ? "shrink-0 text-cyan-300" : "shrink-0 text-blue-600"
                }
              />
              <span
                className={`text-[11px] font-medium leading-snug sm:text-sm ${isDark ? "text-white" : "text-slate-800"}`}
              >
                Secure
                <br />
                Shopping
              </span>
            </div>

            <div className="flex items-center justify-center gap-2 px-2 sm:gap-3 sm:px-4">
              <Truck
                size={22}
                className={
                  isDark ? "shrink-0 text-cyan-300" : "shrink-0 text-blue-600"
                }
              />
              <span
                className={`text-[11px] font-medium leading-snug sm:text-sm ${isDark ? "text-white" : "text-slate-800"}`}
              >
                Fast
                <br />
                Delivery
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pl-2 sm:gap-3 sm:pl-4">
              <Headphones
                size={22}
                className={
                  isDark ? "shrink-0 text-cyan-300" : "shrink-0 text-blue-600"
                }
              />
              <span
                className={`text-[11px] font-medium leading-snug sm:text-sm ${isDark ? "text-white" : "text-slate-800"}`}
              >
                24/7
                <br />
                Support
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT LOGIN SECTION */}
        <section
          className={`flex min-h-[620px] w-full min-w-0 items-center justify-center border-t p-6 sm:p-10 lg:min-h-[700px] lg:border-l lg:border-t-0 lg:p-12 xl:p-16 ${
            isDark
              ? "border-white/10 bg-[#0A1020]"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="w-full min-w-0 max-w-md">
            <div className="mb-8 flex justify-center lg:hidden">
              <img
                src={isDark ? logoLight : logoDark}
                alt="VayuKart"
                className="h-11 w-auto object-contain"
              />
            </div>

            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500 sm:text-sm">
                Welcome Back
              </p>

              <h2
                className={`mt-4 text-3xl font-bold tracking-tight sm:text-4xl ${heading}`}
              >
                Sign in to VayuKart
              </h2>

              <p className={`mt-4 text-sm leading-7 sm:text-base ${muted}`}>
                Enter your account details to continue your shopping journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className={`mb-3 block text-sm font-semibold ${heading}`}
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className={`${inputStyle} ${errors.email ? "border-red-500" : ""}`}
                  />
                </div>

                {errors.email && (
                  <p className="mt-2 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label
                    htmlFor="password"
                    className={`text-sm font-semibold ${heading}`}
                  >
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className={`shrink-0 text-xs font-semibold transition sm:text-sm ${
                      isDark
                        ? "!text-sky-400 hover:!text-sky-300"
                        : "!text-blue-600 hover:!text-blue-700"
                    }`}
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={`${inputStyle} pr-12 ${errors.password ? "border-red-500" : ""}`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-400"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-xs text-red-500">{errors.password}</p>
                )}
              </div>

              {/* API MESSAGE */}
              {message && (
                <div
                  role="alert"
                  className={`rounded-xl border p-4 text-xs leading-5 ${
                    messageType === "success"
                      ? isDark
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : isDark
                        ? "border-red-400/20 bg-red-400/10 text-red-300"
                        : "border-red-200 bg-red-50 text-red-600"
                  }`}
                >
                  {message}
                </div>
              )}

              {/* SIGN IN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}
                {!loading && <ArrowRight size={20} />}
              </button>
            </form>

            <p className={`mt-8 text-center text-sm ${muted}`}>
              Don't have an account?{" "}
              <Link
                to="/signup"
                className={`font-bold transition ${
                  isDark
                    ? "text-blue-400 hover:text-blue-300"
                    : "text-blue-600 hover:text-blue-700"
                }`}
              >
                Create Account
              </Link>
            </p>

            <div
              className={`mt-8 flex items-center justify-center gap-2 border-t pt-6 text-xs ${
                isDark
                  ? "border-white/10 text-slate-400"
                  : "border-slate-200 text-slate-500"
              }`}
            >
              <ShieldCheck size={17} className="shrink-0 text-blue-500" />
              <span className="text-center">
                Secure shopping experience with VayuKart
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
