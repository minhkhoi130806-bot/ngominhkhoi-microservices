import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { AUTH_CHANGE_EVENT, getCurrentUser } from "../services/authService";

export default function AdminLayout() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  useEffect(() => {
    const syncUser = () => setCurrentUser(getCurrentUser());
    window.addEventListener(AUTH_CHANGE_EVENT, syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-title">SwiftShip Admin</div>
        <div style={{ fontSize: "0.8rem", color: "#94a3b8", padding: "0 0.75rem 0.75rem" }}>
          {currentUser.fullName} ({currentUser.role})
        </div>
        <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Tổng quan (Dashboard)
        </NavLink>
        <NavLink to="/admin/customers" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý khách hàng
        </NavLink>
        <NavLink to="/admin/drivers" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý tài xế
        </NavLink>
        <NavLink to="/admin/service-types" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Gói dịch vụ vận chuyển
        </NavLink>
        <NavLink to="/admin/deliveries" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý đơn giao hàng
        </NavLink>
        <div style={{ marginTop: "auto", paddingTop: "1rem", borderTop: "1px solid #1e293b" }}>
          <NavLink to="/" className="admin-nav-link">
            ← Về trang Khách hàng
          </NavLink>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
