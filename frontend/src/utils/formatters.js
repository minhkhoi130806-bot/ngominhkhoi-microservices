export function formatCurrency(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "0 đ";
  }
  return new Intl.NumberFormat("vi-VN").format(Number(amount)) + " đ";
}

export function formatDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN");
}

export const DELIVERY_STATUSES = [
  { value: "PENDING", label: "Chờ lấy hàng" },
  { value: "PICKED_UP", label: "Đã lấy hàng" },
  { value: "IN_TRANSIT", label: "Đang vận chuyển" },
  { value: "DELIVERED", label: "Đã giao thành công" },
  { value: "CANCELLED", label: "Đã hủy" },
];
