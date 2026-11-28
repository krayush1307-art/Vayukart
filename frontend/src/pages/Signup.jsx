import { useState } from "react";
import axios from "axios";

import {
  User,
  Mail,
  Phone,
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

function Signup() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const location = useLocation();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    let updatedValue = type === "checkbox" ? checked : value;

    if (name === "phone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage("");
    setMessageType("");
  };

  const validateForm = () => {
    const newErrors = {};

    const normalizedFullName = formData.fullName.trim().replace(/\s+/g, " ");

    if (!/^[\p{L}][\p{L}\s.'-]{2,79}$/u.test(normalizedFullName)) {
      newErrors.fullName = "Please enter a valid full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (formData.password.length < 8 || formData.password.length > 128) {
      newErrors.password = "Password must contain 8 to 128 characters.";
    }

    if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Please accept the terms and conditions.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // BACKEND SIGNUP API
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await axios.post(
        "https://vayukart-backend.onrender.com/api/auth/register",
        {
          fullName: formData.fullName.trim().replace(/\s+/g, " "),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone,
          password: formData.password,
        },
      );

      const { token, user } = response.data;

      // Save authentication details
      login(token, user);
      setMessage("Account created successfully! Redirecting...");
      setMessageType("success");

      // Redirect to homepage
      navigate(location.state?.from?.pathname || "/", {
        replace: true,
      });
    } catch (error) {
      console.error("Signup error:", error);

      const errorMessage =
        error.response?.data?.message ||
        "Unable to connect to the server. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full rounded-xl border px-4 py-3 pl-11 text-sm outline-none transition ${
    isDark
      ? "border-white/10 bg-white/[0.04] text-white placeholder:text-slate-500 focus:border-sky-400"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-blue-500"
  }`;

  const labelClass = `mb-2 block text-sm font-semibold ${
    isDark ? "text-slate-200" : "text-slate-700"
  }`;

  const errorClass = "mt-1.5 text-xs text-red-500";

  const heroImage = isDark ? loginHero3d : loginHero3dDark;

  return (
    <main
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "bg-[#080E1B]" : "bg-[#F5F8FF]"
      }`}
    >
      <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-2">
        {/* LEFT BRAND SECTION - DESIGN UNCHANGED */}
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
                className={`h-[3px] w-14 rounded-full ${
                  isDark ? "bg-cyan-400" : "bg-blue-600"
                }`}
              />
              <div
                className={`h-[3px] w-7 rounded-full ${
                  isDark ? "bg-sky-400/60" : "bg-blue-400/60"
                }`}
              />
              <div
                className={`h-[3px] w-3 rounded-full ${
                  isDark ? "bg-white/30" : "bg-blue-300"
                }`}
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
                className={`text-[11px] font-medium leading-snug sm:text-sm ${
                  isDark ? "text-white" : "text-slate-800"
                }`}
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
                className={`text-[11px] font-medium leading-snug sm:text-sm ${
                  isDark ? "text-white" : "text-slate-800"
                }`}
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
                className={`text-[11px] font-medium leading-snug sm:text-sm ${
                  isDark ? "text-white" : "text-slate-800"
                }`}
              >
                24/7
                <br />
                Support
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT SIGNUP SECTION */}
        <section
          className={`flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 ${
            isDark ? "bg-[#080E1B]" : "bg-white"
          }`}
        >
          <div className="w-full max-w-[440px]">
            <Link to="/" className="mb-8 flex justify-center lg:hidden">
              <img
                src={isDark ? logoDark : logoLight}
                alt="VayuKart"
                className="h-11 w-auto object-contain"
              />
            </Link>

            <div className="mb-7">
              <span
                className={`text-xs font-bold uppercase tracking-[3px] ${
                  isDark ? "text-sky-400" : "text-blue-600"
                }`}
              >
                Get Started
              </span>

              <h2
                className={`mt-3 text-3xl font-bold tracking-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                Create Account
              </h2>

              <p
                className={`mt-2 text-sm ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Join VayuKart and experience smarter shopping.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* FULL NAME */}
              <div>
                <label className={labelClass}>Full Name</label>

                <div className="relative">
                  <User
                    size={18}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  />

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>

                {errors.fullName && (
                  <p className={errorClass}>{errors.fullName}</p>
                )}
              </div>

              {/* EMAIL */}
              <div>
                <label className={labelClass}>Email Address</label>

                <div className="relative">
                  <Mail
                    size={18}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>

                {errors.email && <p className={errorClass}>{errors.email}</p>}
              </div>

              {/* PHONE */}
              <div>
                <label className={labelClass}>Mobile Number</label>

                <div className="relative">
                  <Phone
                    size={18}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  />

                  <span
                    className={`absolute left-11 top-1/2 -translate-y-1/2 border-r pr-3 text-sm ${
                      isDark
                        ? "border-white/10 text-slate-400"
                        : "border-slate-200 text-slate-500"
                    }`}
                  >
                    +91
                  </span>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    autoComplete="tel-national"
                    inputMode="numeric"
                    maxLength={10}
                    className={`${inputClass} pl-[88px]`}
                  />
                </div>

                {errors.phone && <p className={errorClass}>{errors.phone}</p>}
              </div>

              {/* PASSWORD */}
              <div>
                <label className={labelClass}>Password</label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className={errorClass}>{errors.password}</p>
                )}
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label className={labelClass}>Confirm Password</label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className={errorClass}>{errors.confirmPassword}</p>
                )}
              </div>

              {/* TERMS */}
              <div>
                <label
                  className={`flex cursor-pointer items-start gap-3 text-xs leading-5 ${
                    isDark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="acceptTerms"
                    checked={formData.acceptTerms}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                  />

                  <span>
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className={
                        isDark
                          ? "font-semibold text-sky-400"
                          : "font-semibold text-blue-600"
                      }
                    >
                      Terms & Conditions
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      className={
                        isDark
                          ? "font-semibold text-sky-400"
                          : "font-semibold text-blue-600"
                      }
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                {errors.acceptTerms && (
                  <p className={errorClass}>{errors.acceptTerms}</p>
                )}
              </div>

              {/* API MESSAGE */}
              {message && (
                <p
                  role="alert"
                  className={`rounded-xl border p-3 text-xs leading-5 ${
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
                </p>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <p
              className={`mt-7 text-center text-sm ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Already have an account?{" "}
              <Link
                to="/login"
                className={`font-bold ${
                  isDark
                    ? "text-sky-400 hover:text-sky-300"
                    : "text-blue-600 hover:text-blue-700"
                }`}
              >
                Sign In
              </Link>
            </p>

            <p
              className={`mt-8 text-center text-xs ${
                isDark ? "text-slate-600" : "text-slate-400"
              }`}
            >
              © {new Date().getFullYear()} VayuKart. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Signup;
