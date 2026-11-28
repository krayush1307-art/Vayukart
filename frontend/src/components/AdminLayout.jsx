import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen">
      <AdminSidebar />

      <div className="min-h-screen lg:ml-[260px]">
        <Outlet />
      </div>
    </div>
  );
}
