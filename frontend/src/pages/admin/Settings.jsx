import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Bell,
  ShieldCheck,
  UserRound,
  Store,
  Check,
} from "lucide-react";

import { useTheme } from "../../components/ThemeContext";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const darkMode = theme === "dark";

  const [notifications, setNotifications] = useState(() => {
    return localStorage.getItem("vayukart-notifications") !== "false";
  });

  useEffect(() => {
    localStorage.setItem("vayukart-notifications", String(notifications));
  }, [notifications]);

  const card = darkMode
    ? "bg-[#111827] border-[#263449] text-white"
    : "bg-white border-slate-200 text-slate-900";

  const muted = darkMode ? "text-slate-400" : "text-slate-500";

  const item = darkMode
    ? "border-[#263449] hover:bg-[#1B2940]"
    : "border-slate-200 hover:bg-slate-50";

  return (
    <div
      className={`min-h-screen p-5 md:p-8 ${
        darkMode ? "bg-[#0B1220] text-white" : "bg-[#F5F7FB] text-slate-900"
      }`}
    >
      <div className="max-w-5xl mx-auto space-y-7">
        <div>
          <p className="text-blue-500 text-sm font-semibold mb-1">
            PREFERENCES
          </p>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <SettingsIcon className="text-blue-500" />
            Settings
          </h1>
          <p className={`mt-2 text-sm ${muted}`}>
            Manage your VayuKart admin preferences.
          </p>
        </div>

        {/* Appearance */}
        <section className={`rounded-2xl border p-5 md:p-6 ${card}`}>
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
              <Sun size={22} />
            </div>
            <div>
              <h2 className="font-bold text-lg">Appearance</h2>
              <p className={`text-sm ${muted}`}>
                Customize your dashboard theme.
              </p>
            </div>
          </div>

          <div
            className={`flex items-center justify-between gap-4 p-4 rounded-xl border ${item}`}
          >
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon className="text-blue-500" />
              ) : (
                <Sun className="text-amber-500" />
              )}
              <div>
                <p className="font-semibold">Dark Mode</p>
                <p className={`text-xs ${muted}`}>
                  {darkMode ? "Currently enabled" : "Currently disabled"}
                </p>
              </div>
            </div>

            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className={`w-14 h-7 rounded-full p-1 transition-colors ${
                darkMode ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  darkMode ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </section>

        {/* Notifications */}
        <section className={`rounded-2xl border p-5 md:p-6 ${card}`}>
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-xl bg-violet-500/10 text-violet-500">
              <Bell size={22} />
            </div>
            <div>
              <h2 className="font-bold text-lg">Notifications</h2>
              <p className={`text-sm ${muted}`}>
                Manage your notification preference.
              </p>
            </div>
          </div>

          <div
            className={`flex items-center justify-between gap-4 p-4 rounded-xl border ${item}`}
          >
            <div>
              <p className="font-semibold">Admin Notifications</p>
              <p className={`text-xs ${muted}`}>
                Notification preference for this browser.
              </p>
            </div>

            <button
              onClick={() => setNotifications((value) => !value)}
              aria-label="Toggle notifications preference"
              className={`w-14 h-7 rounded-full p-1 transition-colors ${
                notifications ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  notifications ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <p className={`text-xs mt-3 ${muted}`}>
            <Check size={13} className="inline mr-1 text-emerald-500" />
            Preference saved automatically.
          </p>
        </section>

        {/* Account sections */}
        <section className={`rounded-2xl border p-5 md:p-6 ${card}`}>
          <h2 className="font-bold text-lg mb-4">Account & Store</h2>

          {[
            {
              icon: UserRound,
              title: "Admin Profile",
              description: "Manage your admin account details.",
            },
            {
              icon: ShieldCheck,
              title: "Security",
              description: "Password and account security.",
            },
            {
              icon: Store,
              title: "Store Information",
              description: "VayuKart business information.",
            },
          ].map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className={`flex items-center gap-3 p-4 border-b last:border-0 ${item}`}
            >
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                <Icon size={20} />
              </div>
              <div>
                <p className="font-semibold">{title}</p>
                <p className={`text-xs ${muted}`}>{description}</p>
              </div>
            </div>
          ))}
        </section>

        <p className={`text-center text-xs ${muted}`}>
          VayuKart Admin Panel · Settings
        </p>
      </div>
    </div>
  );
}
