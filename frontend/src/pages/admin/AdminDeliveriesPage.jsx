import { useEffect, useMemo, useState } from "react";
import StatusBadge from "../../components/StatusBadge";
import { extractErrorMessage } from "../../services/api";
import { deliveryService } from "../../services/deliveryService";
import { driverService } from "../../services/driverService";
import { DELIVERY_STATUSES, formatCurrency, formatDateTime } from "../../utils/formatters";

export default function AdminDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadDeliveries();
  }, [statusFilter]);

  useEffect(() => {
    driverService.getAll().then(setDrivers).catch(() => setDrivers([]));
  }, []);

  async function loadDeliveries() {
    setError("");
    try {
      const list = await deliveryService.getAll(statusFilter || undefined);
      setDeliveries(list);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh sách đơn giao hàng"));
    }
  }

  const filteredDeliveries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return deliveries;
    return deliveries.filter(
      (d) =>
        d.trackingNumber?.toLowerCase().includes(q) ||
        d.senderName?.toLowerCase().includes(q) ||
        d.receiverName?.toLowerCase().includes(q) ||
        d.receiverPhone?.toLowerCase().includes(q)
    );
  }, [deliveries, search]);

  async function handleStatusChange(id, newStatus) {
    setError("");
    setSuccess("");
    try {
      const updated = await deliveryService.updateStatus(id, newStatus);
      const statusLabel = DELIVERY_STATUSES.find((s) => s.value === newStatus)?.label || newStatus;
      setSuccess(`Đã chuyển trạng thái đơn ${updated.trackingNumber} sang "${statusLabel}".`);
      setDeliveries((prev) => prev.map((item) => (item.id === id ? updated : item)));
      if (selectedDelivery?.id === id) {
        setSelectedDelivery(updated);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể cập nhật trạng thái đơn hàng"));
    }
  }

  async function handleAssignDriver(id, driverId) {
    if (!driverId) return;
    setError("");
    setSuccess("");
    try {
      const updated = await deliveryService.assignDriver(id, driverId);
      setSuccess(`Đã phân công tài xế ${updated.driverName} giao đơn ${updated.trackingNumber} và gửi thông báo thành công.`);
      setDeliveries((prev) => prev.map((item) => (item.id === id ? updated : item)));
      if (selectedDelivery?.id === id) {
        setSelectedDelivery(updated);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể phân công tài xế cho đơn này"));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm(`Bạn có chắc muốn xóa đơn giao hàng #${id}?`)) return;
    setError("");
    setSuccess("");
    try {
      await deliveryService.remove(id);
      setSuccess("Đã xóa đơn giao hàng.");
      if (selectedDelivery?.id === id) {
        setSelectedDelivery(null);
      }
      loadDeliveries();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa đơn giao hàng"));
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "1.55rem", marginBottom: "0.2rem" }}>Quản lý đơn giao hàng</h1>
        <p style={{ color: "var(--text-muted)", margin: 0 }}>
          Theo dõi, lọc trạng thái, phân công tài xế và điều phối giao hàng
        </p>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}

      <div className="card">
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", flex: "1 1 420px" }}>
            <input
              className="form-control"
              style={{ maxWidth: "300px" }}
              placeholder="Tìm mã vận đơn, người gửi/nhận..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-control"
              style={{ maxWidth: "220px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              {DELIVERY_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label} ({s.value})
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="btn btn-outline" onClick={loadDeliveries}>
            Làm mới
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã vận đơn</th>
                <th>Khách hàng</th>
                <th>Gói dịch vụ</th>
                <th>Người nhận</th>
                <th>Khối lượng</th>
                <th>Cước phí</th>
                <th>Tài xế phân công</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredDeliveries.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    Không có đơn giao hàng nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredDeliveries.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.trackingNumber}</strong></td>
                    <td>
                      #{d.customerId} — {d.senderName}
                      <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{d.senderPhone}</div>
                    </td>
                    <td>{d.serviceTypeName}</td>
                    <td>
                      {d.receiverName}
                      <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{d.receiverPhone}</div>
                    </td>
                    <td>{d.weightKg} kg</td>
                    <td><strong>{formatCurrency(d.totalFee)}</strong></td>
                    <td>
                      <select
                        className="form-control"
                        style={{ minHeight: "36px", minWidth: "165px", padding: "0.25rem 0.5rem" }}
                        value={d.driverId || ""}
                        onChange={(e) => handleAssignDriver(d.id, e.target.value)}
                      >
                        <option value="">-- Chọn tài xế --</option>
                        {drivers.map((drv) => (
                          <option key={drv.id} value={drv.id}>
                            {drv.fullName} ({drv.status})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        style={{ minHeight: "36px", minWidth: "155px", padding: "0.25rem 0.5rem" }}
                        value={d.status}
                        onChange={(e) => handleStatusChange(d.id, e.target.value)}
                      >
                        {DELIVERY_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDelivery(d)}>
                          Chi tiết
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDelivery ? (
        <div className="card" style={{ borderColor: "var(--border-blue)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
            <h2 style={{ fontSize: "1.15rem", margin: 0 }}>
              Chi tiết vận đơn {selectedDelivery.trackingNumber}
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <StatusBadge status={selectedDelivery.status} />
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDelivery(null)}>
                Đóng
              </button>
            </div>
          </div>

          <div className="grid-2">
            <div>
              <p><strong>Người gửi:</strong> {selectedDelivery.senderName} ({selectedDelivery.senderPhone})</p>
              <p><strong>Địa chỉ lấy hàng:</strong> {selectedDelivery.senderAddress}</p>
              <p><strong>Khách hàng ID:</strong> #{selectedDelivery.customerId}</p>
              <p><strong>Ghi chú:</strong> {selectedDelivery.note || "Không có"}</p>
            </div>
            <div>
              <p><strong>Người nhận:</strong> {selectedDelivery.receiverName} ({selectedDelivery.receiverPhone})</p>
              <p><strong>Địa chỉ giao hàng:</strong> {selectedDelivery.receiverAddress}</p>
              <p><strong>Gói dịch vụ:</strong> {selectedDelivery.serviceTypeName} ({selectedDelivery.serviceTypeCode})</p>
              <p><strong>Tài xế phụ trách:</strong> {selectedDelivery.driverName ? `${selectedDelivery.driverName} (#${selectedDelivery.driverId})` : "Chưa phân công"}</p>
              <p><strong>Khối lượng / Tổng cước:</strong> {selectedDelivery.weightKg} kg • {formatCurrency(selectedDelivery.totalFee)}</p>
              <p><strong>Ngày tạo:</strong> {formatDateTime(selectedDelivery.createdAt)}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
