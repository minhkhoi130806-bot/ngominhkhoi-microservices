import { NavLink } from "react-router-dom";

export default function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand-link">
          <span className="brand-badge">SS</span>
          <span>SwiftShip Express</span>
        </NavLink>

        <nav className="nav-links" aria-label="Điều hướng chính">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Trang chủ
          </NavLink>
          <NavLink to="/create-delivery" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Tạo đơn giao hàng
          </NavLink>
          <NavLink to="/tracking" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Tra cứu vận đơn
          </NavLink>
          <NavLink to="/addresses" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Sổ địa chỉ
          </NavLink>
          <NavLink to="/admin" className="nav-link nav-link-admin">
            Quản trị (Admin)
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
