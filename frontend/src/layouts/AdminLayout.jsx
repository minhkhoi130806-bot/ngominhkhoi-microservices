import { NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-title">SwiftShip Admin</div>
        <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Tổng quan (Dashboard)
        </NavLink>
        <NavLink to="/admin/customers" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
          Quản lý khách hàng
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
