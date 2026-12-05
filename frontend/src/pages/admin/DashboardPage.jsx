import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";
import { extractErrorMessage } from "../../services/api";
import { customerService } from "../../services/customerService";
import { deliveryService } from "../../services/deliveryService";
import { serviceTypeService } from "../../services/serviceTypeService";
import { DELIVERY_STATUSES, formatCurrency, formatDateTime } from "../../utils/formatters";

export default function DashboardPage() {
  const [customers, setCustomers] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([customerService.getAll(), serviceTypeService.getAll(), deliveryService.getAll()])
      .then(([custData, stData, delData]) => {
        if (!active) return;
        setCustomers(custData);
        setServiceTypes(stData);
        setDeliveries(delData);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không tải được dữ liệu tổng quan"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalRevenue = useMemo(
    () =>
      deliveries
        .filter((d) => d.status !== "CANCELLED")
        .reduce((sum, d) => sum + Number(d.totalFee || 0), 0),
    [deliveries]
  );

  const statusCounts = useMemo(() => {
    const counts = {};
    DELIVERY_STATUSES.forEach((s) => {
      counts[s.value] = 0;
    });
    deliveries.forEach((d) => {
      counts[d.status] = (counts[d.status] || 0) + 1;
    });
    return counts;
  }, [deliveries]);

  if (loading) {
    return <div className="card">Đang tải dữ liệu Dashboard...</div>;
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", marginBottom: "0.2rem" }}>Tổng quan hệ thống vận chuyển</h1>
          <p style={{ color: "var(--text-muted)", margin: 0 }}>
            Dữ liệu tổng hợp trực tiếp từ Customer Service (:8081) và Delivery Service (:8082)
          </p>
        </div>
        <Link to="/admin/deliveries" className="btn btn-primary">
          Quản lý đơn hàng →
        </Link>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-label">Tổng khách hàng</div>
          <div className="stat-value" style={{ color: "var(--primary)" }}>{customers.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Gói dịch vụ</div>
          <div className="stat-value">{serviceTypes.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tổng đơn giao hàng</div>
          <div className="stat-value" style={{ color: "var(--accent)" }}>{deliveries.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Doanh thu cước (trừ hủy)</div>
          <div className="stat-value" style={{ color: "var(--success)" }}>{formatCurrency(totalRevenue)}</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.2rem", marginBottom: "0.85rem" }}>Thống kê theo trạng thái đơn</h2>
        <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
          {DELIVERY_STATUSES.map((s) => (
            <div
              key={s.value}
              style={{
                flex: "1 1 150px",
                padding: "0.85rem",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
                background: "#f8fafc",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <StatusBadge status={s.value} />
              <strong style={{ fontSize: "1.2rem" }}>{statusCounts[s.value] || 0}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
          <h2 style={{ fontSize: "1.2rem", margin: 0 }}>Đơn giao hàng mới nhất</h2>
          <Link to="/admin/deliveries" className="btn btn-outline btn-sm">
            Xem tất cả
          </Link>
        </div>
        {deliveries.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>Chưa có đơn giao hàng nào.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã vận đơn</th>
                  <th>Gói dịch vụ</th>
                  <th>Người gửi</th>
                  <th>Người nhận</th>
                  <th>Cước phí</th>
                  <th>Trạng thái</th>
                  <th>Thời gian tạo</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.slice(0, 8).map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.trackingNumber}</strong></td>
                    <td>{d.serviceTypeName}</td>
                    <td>{d.senderName}</td>
                    <td>{d.receiverName}</td>
                    <td>{formatCurrency(d.totalFee)}</td>
                    <td><StatusBadge status={d.status} /></td>
                    <td>{formatDateTime(d.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
