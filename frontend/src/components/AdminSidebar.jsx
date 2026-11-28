import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { useTheme } from "./ThemeContext";

const navigation = [
  { label: "Overview", path: "/admin", icon: LayoutDashboard },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Products", path: "/admin/products", icon: Package },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Analytics", path: "/admin/analytics", icon: ChartNoAxesCombined },
  { label: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminSidebar() {
  const { logout } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const isActive = (path) =>
    path === "/admin"
      ? location.pathname === "/admin"
      : location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <button
        onClick={() => setSidebarOpen(true)}
        className={`fixed left-4 top-4 z-40 rounded-xl border p-2.5 shadow-lg lg:hidden ${
          isDark
            ? "border-slate-700 bg-[#0D1729] text-white"
            : "border-slate-200 bg-white text-slate-900"
        }`}
        aria-label="Open admin menu"
      >
        <Menu size={21} />
      </button>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r transition-transform duration-300 lg:translate-x-0 ${
          isDark
            ? "border-slate-800 bg-[#0D1729] text-white"
            : "border-slate-200 bg-white text-slate-900"
        } ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-slate-700/20 px-6">
          <div>
            <h1 className="text-2xl font-black tracking-tight">
              Vayu<span className="text-blue-500">Kart</span>
            </h1>
            <p
              className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[3px] ${mutedText}`}
            >
              Admin Command Center
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 lg:hidden"
            aria-label="Close admin menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p
            className={`mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] ${mutedText}`}
          >
            Workspace
          </p>

          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                      : isDark
                        ? "text-slate-400 hover:bg-slate-800 hover:text-white"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div
            className={`rounded-2xl p-4 ${isDark ? "bg-blue-500/10" : "bg-blue-50"}`}
          >
            <div className="mb-2 flex items-center gap-2 text-blue-500">
              <ChartNoAxesCombined size={18} />
              <span className="text-xs font-bold">VayuKart Insights</span>
            </div>
            <p className={`text-xs leading-5 ${mutedText}`}>
              Your store performance, all in one place.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className={`mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
              isDark
                ? "text-red-400 hover:bg-red-500/10"
                : "text-red-600 hover:bg-red-50"
            }`}
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
