
import {
  ArrowUpRight,
  Headphones,
  ShieldCheck,
  Truck,
} from "lucide-react";

import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
} from "react-icons/fa";

import { FaXTwitter } from "react-icons/fa6";

import { useTheme } from "./ThemeContext";
import lightLogo from "../assets/vayukart-logo-light.jpg";
import darkLogo from "../assets/vayukart-logo-dark.jpg";

const footerLinks = {
  Shop: [
    "Electronics",
    "Fashion",
    "Footwear",
    "Accessories",
    "Home & Living",
  ],
  "Customer Care": [
    "Contact Us",
    "FAQs",
    "Shipping Policy",
    "Returns & Refunds",
    "Order Tracking",
  ],
  "About VayuKart": [
    "Our Story",
    "How VANI Works",
    "Privacy Policy",
    "Terms & Conditions",
  ],
};

const socials = [
  {
    name: "Instagram",
    icon: FaInstagram,
    url: "https://www.instagram.com/",
  },
  {
    name: "Facebook",
    icon: FaFacebookF,
    url: "https://www.facebook.com/",
  },
  {
    name: "YouTube",
    icon: FaYoutube,
    url: "https://www.youtube.com/",
  },
  {
    name: "X",
    icon: FaXTwitter,
    url: "https://x.com/",
  },
];

function Footer() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <footer
      className={`border-t transition-colors duration-300 ${
        isDark
          ? "border-white/10 bg-[#080E1C] text-slate-300"
          : "border-slate-200 bg-[#F7F9FC] text-slate-600"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10">

          {/* Brand */}
          <div className="max-w-sm">
            <a href="/" className="inline-flex items-center">
              <img
                src={isDark ? darkLogo : lightLogo}
                alt="VayuKart"
                className="h-14 w-auto object-contain"
              />
            </a>

            <p className="mt-5 text-sm leading-7">
              Your everyday shopping destination.
              Discover products you love and enjoy a
              smarter shopping experience with VANI.
            </p>

            {/* Original social brand icons */}
            <div className="mt-6 flex items-center gap-3">
              {socials.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.name}
                    title={social.name}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 hover:-translate-y-1 hover:border-blue-500 hover:bg-blue-600 hover:text-white ${
                      isDark
                        ? "border-white/10 bg-white/5 text-slate-300"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Footer links */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3
                className={`mb-6 text-sm font-bold tracking-wide ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {heading}
              </h3>

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      onClick={(event) => event.preventDefault()}
                      className="group inline-flex items-center gap-1 text-sm transition-colors hover:text-blue-500"
                    >
                      {link}
                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* VANI banner */}
        <div
          className={`mt-14 flex flex-col gap-5 rounded-2xl border p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8 ${
            isDark
              ? "border-blue-400/20 bg-gradient-to-r from-blue-500/10 to-indigo-500/10"
              : "border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50"
          }`}
        >
          <div className="max-w-xl">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
                Meet your shopping assistant
              </span>
            </div>

            <h3
              className={`text-xl font-bold sm:text-2xl ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              Shopping made smarter with VANI.
            </h3>

            <p className="mt-2 text-sm leading-6">
              Tell VANI what you need. Find products
              that match your style and budget.
            </p>
          </div>

          <a
            href="#"
            onClick={(event) => event.preventDefault()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-700"
          >
            Explore VANI
            <ArrowUpRight size={17} />
          </a>
        </div>

        {/* Service highlights */}
        <div
          className={`mt-12 grid gap-6 border-b pb-10 sm:grid-cols-3 ${
            isDark ? "border-white/10" : "border-slate-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <Truck className="shrink-0 text-blue-500" size={22} />
            <div>
              <p className={isDark ? "font-semibold text-white" : "font-semibold text-slate-900"}>
                Easy Shopping
              </p>
              <p className="mt-1 text-xs">
                A smooth shopping experience
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ShieldCheck className="shrink-0 text-blue-500" size={22} />
            <div>
              <p className={isDark ? "font-semibold text-white" : "font-semibold text-slate-900"}>
                Shopping Confidence
              </p>
              <p className="mt-1 text-xs">
                Designed with your trust in mind
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Headphones className="shrink-0 text-blue-500" size={22} />
            <div>
              <p className={isDark ? "font-semibold text-white" : "font-semibold text-slate-900"}>
                Customer Support
              </p>
              <p className="mt-1 text-xs">
                Help when you need it
              </p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col gap-4 pt-7 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} VayuKart. All rights reserved.
          </p>

          <p className="flex items-center gap-2">
            Made for smarter shopping
            <span className="text-blue-500">✦</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
