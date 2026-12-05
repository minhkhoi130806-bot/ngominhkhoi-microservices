const STATUS_MAP = {
  PENDING: { label: "Chờ lấy hàng", className: "badge-pending" },
  PICKED_UP: { label: "Đã lấy hàng", className: "badge-picked" },
  IN_TRANSIT: { label: "Đang giao", className: "badge-transit" },
  DELIVERED: { label: "Đã giao", className: "badge-delivered" },
  CANCELLED: { label: "Đã hủy", className: "badge-cancelled" },
  ACTIVE: { label: "Hoạt động", className: "badge-active" },
  INACTIVE: { label: "Ngừng hoạt động", className: "badge-inactive" },
};

export default function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || { label: status || "—", className: "badge-pending" };
  return <span className={`badge ${info.className}`}>{info.label}</span>;
}
