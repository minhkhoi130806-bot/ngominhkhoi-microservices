import { useEffect, useState } from "react";
import { extractErrorMessage } from "../../services/api";
import { driverService } from "../../services/driverService";
import { formatDateTime } from "../../utils/formatters";

const EMPTY_FORM = {
  fullName: "",
  phone: "",
  vehiclePlate: "",
  vehicleType: "Xe máy",
  status: "AVAILABLE",
};

const DRIVER_STATUS_LABELS = {
  AVAILABLE: { label: "Sẵn sàng", cls: "badge badge-available" },
  BUSY: { label: "Đang giao", cls: "badge badge-busy" },
  INACTIVE: { label: "Tạm nghỉ", cls: "badge badge-inactive" },
};

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadDrivers();
  }, []);

  async function loadDrivers() {
    try {
      const list = await driverService.getAll();
      setDrivers(list);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh sách tài xế (kiểm tra Driver Service 8083)"));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editingId) {
        await driverService.update(editingId, form);
        setSuccess("Đã cập nhật thông tin tài xế.");
      } else {
        await driverService.create(form);
        setSuccess("Đã thêm tài xế mới.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadDrivers();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể lưu thông tin tài xế"));
    }
  }

  function handleEdit(driver) {
    setEditingId(driver.id);
    setForm({
      fullName: driver.fullName,
      phone: driver.phone,
      vehiclePlate: driver.vehiclePlate,
      vehicleType: driver.vehicleType,
      status: driver.status,
    });
  }

  async function handleDelete(id) {
    if (!window.confirm(`Xóa tài xế #${id}?`)) return;
    setError("");
    setSuccess("");
    try {
      await driverService.remove(id);
      setSuccess("Đã xóa tài xế.");
      if (selectedDriver?.id === id) {
        setSelectedDriver(null);
        setNotifications([]);
      }
      loadDrivers();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa tài xế"));
    }
  }

  async function handleViewNotifications(driver) {
    setSelectedDriver(driver);
    try {
      const list = await driverService.getNotifications(driver.id);
      setNotifications(list);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải thông báo phân công của tài xế"));
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "1.55rem", marginBottom: "0.2rem" }}>Quản lý đội ngũ tài xế</h1>
        <p style={{ color: "var(--text-muted)", margin: 0 }}>
          Quản lý thông tin tài xế và xem danh sách đơn hàng đã phân công
        </p>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}

      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.85rem" }}>
          {editingId ? `Cập nhật tài xế #${editingId}` : "Thêm tài xế mới"}
        </h2>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Họ tên *</label>
            <input
              className="form-control"
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Số điện thoại *</label>
            <input
              className="form-control"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="0911222333"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Biển số xe *</label>
            <input
              className="form-control"
              value={form.vehiclePlate}
              onChange={(e) => setForm((p) => ({ ...p, vehiclePlate: e.target.value }))}
              placeholder="59C1-12345"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Loại xe *</label>
            <select
              className="form-control"
              value={form.vehicleType}
              onChange={(e) => setForm((p) => ({ ...p, vehicleType: e.target.value }))}
            >
              <option value="Xe máy">Xe máy</option>
              <option value="Xe tải nhỏ">Xe tải nhỏ</option>
              <option value="Xe tải lớn">Xe tải lớn</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Trạng thái</label>
            <select
              className="form-control"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="AVAILABLE">Sẵn sàng (AVAILABLE)</option>
              <option value="BUSY">Đang bận (BUSY)</option>
              <option value="INACTIVE">Ngưng hoạt động (INACTIVE)</option>
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
          <button type="submit" className="btn btn-primary">
            {editingId ? "Lưu cập nhật" : "Thêm tài xế"}
          </button>
          {editingId ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Hủy
            </button>
          ) : null}
        </div>
      </form>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Họ tên</th>
                <th>SĐT</th>
                <th>Biển số</th>
                <th>Loại xe</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {drivers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    Chưa có tài xế nào.
                  </td>
                </tr>
              ) : (
                drivers.map((d) => (
                  <tr key={d.id}>
                    <td>#{d.id}</td>
                    <td><strong>{d.fullName}</strong></td>
                    <td>{d.phone}</td>
                    <td>{d.vehiclePlate}</td>
                    <td>{d.vehicleType}</td>
                    <td>
                      <span className={DRIVER_STATUS_LABELS[d.status]?.cls || "badge"}>
                        {DRIVER_STATUS_LABELS[d.status]?.label || d.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleViewNotifications(d)}>
                          Đơn đã phân công
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(d)}>
                          Sửa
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

      {selectedDriver ? (
        <div className="card" style={{ borderColor: "var(--border-blue)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <h2 style={{ fontSize: "1.1rem", margin: 0 }}>
              Thông báo nhận đơn của tài xế {selectedDriver.fullName}
            </h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDriver(null)}>
              Đóng
            </button>
          </div>
          {notifications.length === 0 ? (
            <p style={{ color: "var(--text-muted)", margin: 0 }}>Chưa có thông báo phân công nào.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.2rem", display: "grid", gap: "0.45rem" }}>
              {notifications.map((n) => (
                <li key={n.id}>
                  <strong>{n.trackingNumber}</strong>: {n.message}{" "}
                  <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                    ({formatDateTime(n.receivedAt)})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
