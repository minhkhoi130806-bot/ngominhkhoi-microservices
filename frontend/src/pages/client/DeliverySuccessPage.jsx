import { Link, useLocation } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";
import { formatCurrency, formatDateTime } from "../../utils/formatters";

export default function DeliverySuccessPage() {
  const location = useLocation();
  const delivery = location.state?.delivery;

  if (!delivery) {
    return (
      <div className="card">
        <h2>Không có thông tin đơn hàng vừa tạo</h2>
        <p style={{ color: "var(--text-muted)" }}>
          Bạn có thể tạo đơn giao hàng mới hoặc tra cứu bằng mã vận đơn.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link to="/create-delivery" className="btn btn-primary">
            Tạo đơn mới
          </Link>
          <Link to="/tracking" className="btn btn-outline">
            Tra cứu vận đơn
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: "760px", margin: "0 auto" }}>
      <div className="alert alert-success">
        <strong>Tạo đơn giao hàng thành công!</strong> Mã vận đơn của bạn là{" "}
        <strong style={{ fontSize: "1.1rem" }}>{delivery.trackingNumber}</strong>.
      </div>

      <h2 style={{ marginBottom: "1rem" }}>Chi tiết vận đơn #{delivery.id}</h2>
      <div style={{ display: "grid", gap: "0.65rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Mã vận đơn:</span>
          <strong>{delivery.trackingNumber}</strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Trạng thái:</span>
          <StatusBadge status={delivery.status} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Gói dịch vụ:</span>
          <strong>
            {delivery.serviceTypeName} ({delivery.serviceTypeCode})
          </strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Người gửi:</span>
          <span>
            {delivery.senderName} ({delivery.senderPhone}) — {delivery.senderAddress}
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Người nhận:</span>
          <span>
            {delivery.receiverName} ({delivery.receiverPhone}) — {delivery.receiverAddress}
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Khối lượng:</span>
          <span>{delivery.weightKg} kg</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Tổng cước phí:</span>
          <strong style={{ color: "var(--accent)", fontSize: "1.2rem" }}>
            {formatCurrency(delivery.totalFee)}
          </strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Thời gian tạo:</span>
          <span>{formatDateTime(delivery.createdAt)}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
        <Link to={`/tracking?code=${delivery.trackingNumber}`} className="btn btn-primary">
          Tra cứu vận đơn này
        </Link>
        <Link to="/create-delivery" className="btn btn-outline">
          Tạo thêm đơn khác
        </Link>
        <Link to="/" className="btn btn-outline">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
