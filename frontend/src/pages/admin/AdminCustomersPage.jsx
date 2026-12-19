import { useEffect, useMemo, useState } from "react";
import StatusBadge from "../../components/StatusBadge";
import { extractErrorMessage, extractFieldErrors } from "../../services/api";
import { addressService } from "../../services/addressService";
import { customerService } from "../../services/customerService";

const EMPTY_CUSTOMER = { fullName: "", email: "", phone: "", status: "ACTIVE" };
const EMPTY_ADDRESS = { receiverName: "", receiverPhone: "", addressLine: "", ward: "", district: "", city: "", isDefault: false };

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_CUSTOMER);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Selected customer for address book & RabbitMQ delivery logs
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [deliveryLogs, setDeliveryLogs] = useState([]);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrError, setAddrError] = useState("");

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      const list = await customerService.getAll();
      setCustomers(list);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh sách khách hàng"));
    }
  }

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.fullName?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q)
    );
  }, [customers, search]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});
    try {
      if (editingId) {
        await customerService.update(editingId, form);
        setSuccess("Cập nhật khách hàng thành công.");
      } else {
        await customerService.create(form);
        setSuccess("Thêm khách hàng mới thành công.");
      }
      setForm(EMPTY_CUSTOMER);
      setEditingId(null);
      loadCustomers();
    } catch (err) {
      setError(extractErrorMessage(err, "Lưu khách hàng thất bại"));
      setFieldErrors(extractFieldErrors(err));
    }
  }

  function handleEdit(c) {
    setEditingId(c.id);
    setForm({
      fullName: c.fullName || "",
      email: c.email || "",
      phone: c.phone || "",
      status: c.status || "ACTIVE",
    });
    setError("");
    setSuccess("");
    setFieldErrors({});
  }

  async function handleDelete(id) {
    if (!window.confirm(`Xóa khách hàng #${id} cùng toàn bộ sổ địa chỉ?`)) return;
    setError("");
    setSuccess("");
    try {
      await customerService.remove(id);
      setSuccess("Đã xóa khách hàng.");
      if (selectedCustomer?.id === id) {
        setSelectedCustomer(null);
        setAddresses([]);
      }
      loadCustomers();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa khách hàng"));
    }
  }

  async function openAddressPanel(customer) {
    setSelectedCustomer(customer);
    setEditingAddrId(null);
    setAddrError("");
    setAddrForm({ ...EMPTY_ADDRESS, receiverName: customer.fullName, receiverPhone: customer.phone });
    try {
      const [list, logs] = await Promise.all([
        addressService.getByCustomerId(customer.id),
        customerService.getDeliveryLogs(customer.id),
      ]);
      setAddresses(list);
      setDeliveryLogs(logs);
    } catch (err) {
      setAddrError(extractErrorMessage(err, "Không tải được sổ địa chỉ hoặc lịch sử đơn hàng"));
    }
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    if (!selectedCustomer) return;
    setAddrError("");
    try {
      if (editingAddrId) {
        await addressService.update(editingAddrId, addrForm);
        setEditingAddrId(null);
      } else {
        await addressService.create(selectedCustomer.id, addrForm);
      }
      const list = await addressService.getByCustomerId(selectedCustomer.id);
      setAddresses(list);
      setAddrForm({ ...EMPTY_ADDRESS, receiverName: selectedCustomer.fullName, receiverPhone: selectedCustomer.phone });
      loadCustomers();
    } catch (err) {
      setAddrError(extractErrorMessage(err, "Không thể lưu địa chỉ"));
    }
  }

  function handleEditAddress(addr) {
    setEditingAddrId(addr.id);
    setAddrForm({
      receiverName: addr.receiverName || "",
      receiverPhone: addr.receiverPhone || "",
      addressLine: addr.addressLine || "",
      ward: addr.ward || "",
      district: addr.district || "",
      city: addr.city || "",
      isDefault: Boolean(addr.isDefault),
    });
    setAddrError("");
  }

  async function handleDeleteAddress(addressId) {
    if (!selectedCustomer) return;
    try {
      await addressService.remove(addressId);
      const list = await addressService.getByCustomerId(selectedCustomer.id);
      setAddresses(list);
      loadCustomers();
    } catch (err) {
      setAddrError(extractErrorMessage(err, "Không thể xóa địa chỉ"));
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "1.55rem", marginBottom: "0.2rem" }}>Quản lý khách hàng (Customer Service)</h1>
        <p style={{ color: "var(--text-muted)", margin: 0 }}>
          Thêm, sửa, xóa khách hàng và quản lý sổ địa chỉ trực tiếp
        </p>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ fontSize: "1.15rem", marginBottom: "0.85rem" }}>
          {editingId ? `Chỉnh sửa khách hàng #${editingId}` : "Thêm khách hàng mới"}
        </h2>

        {error ? <div className="alert alert-error">{error}</div> : null}
        {success ? <div className="alert alert-success">{success}</div> : null}

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Họ và tên *</label>
            <input
              className="form-control"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
            {fieldErrors.fullName ? <small style={{ color: "var(--danger)" }}>{fieldErrors.fullName}</small> : null}
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            {fieldErrors.email ? <small style={{ color: "var(--danger)" }}>{fieldErrors.email}</small> : null}
          </div>

          <div className="form-group">
            <label className="form-label">Số điện thoại *</label>
            <input
              className="form-control"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0901234567"
              required
            />
            {fieldErrors.phone ? <small style={{ color: "var(--danger)" }}>{fieldErrors.phone}</small> : null}
          </div>

          <div className="form-group">
            <label className="form-label">Trạng thái</label>
            <select
              className="form-control"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="ACTIVE">ACTIVE (Hoạt động)</option>
              <option value="INACTIVE">INACTIVE (Khóa)</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", marginTop: "1rem" }}>
          <button type="submit" className="btn btn-primary">
            {editingId ? "Cập nhật khách hàng" : "Thêm khách hàng"}
          </button>
          {editingId ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_CUSTOMER);
                setFieldErrors({});
              }}
            >
              Hủy
            </button>
          ) : null}
        </div>
      </form>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
          <h2 style={{ fontSize: "1.15rem", margin: 0 }}>Danh sách khách hàng ({filteredCustomers.length})</h2>
          <input
            className="form-control"
            style={{ maxWidth: "320px" }}
            placeholder="Tìm theo tên, email, SĐT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Địa chỉ</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((c) => (
                <tr key={c.id}>
                  <td>#{c.id}</td>
                  <td><strong>{c.fullName}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{c.addresses?.length || 0} địa chỉ</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openAddressPanel(c)}>
                        Sổ địa chỉ
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(c)}>
                        Sửa
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer ? (
        <div className="card" style={{ borderColor: "var(--border-blue)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1.15rem", margin: 0 }}>
              Sổ địa chỉ của #{selectedCustomer.id} — {selectedCustomer.fullName}
            </h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedCustomer(null)}>
              Đóng
            </button>
          </div>

          {addrError ? <div className="alert alert-error">{addrError}</div> : null}

          <form onSubmit={handleAddAddress} className="form-grid" style={{ marginBottom: "1rem" }}>
            <input
              className="form-control"
              placeholder="Tên người nhận *"
              value={addrForm.receiverName}
              onChange={(e) => setAddrForm({ ...addrForm, receiverName: e.target.value })}
              required
            />
            <input
              className="form-control"
              placeholder="SĐT người nhận *"
              value={addrForm.receiverPhone}
              onChange={(e) => setAddrForm({ ...addrForm, receiverPhone: e.target.value })}
              required
            />
            <input
              className="form-control"
              placeholder="Số nhà, đường *"
              value={addrForm.addressLine}
              onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
              required
            />
            <input
              className="form-control"
              placeholder="Quận / Huyện"
              value={addrForm.district}
              onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })}
            />
            <input
              className="form-control"
              placeholder="Tỉnh / Thành phố"
              value={addrForm.city}
              onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
            />
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <button type="submit" className="btn btn-primary">
                {editingAddrId ? "Lưu sửa địa chỉ" : "+ Thêm địa chỉ"}
              </button>
              {editingAddrId ? (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setEditingAddrId(null);
                    setAddrForm({ ...EMPTY_ADDRESS, receiverName: selectedCustomer.fullName, receiverPhone: selectedCustomer.phone });
                  }}
                >
                  Hủy
                </button>
              ) : null}
            </div>
          </form>

          {addresses.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>Chưa có địa chỉ nào.</p>
          ) : (
            <div style={{ display: "grid", gap: "0.5rem" }}>
              {addresses.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.7rem",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div>
                    <strong>{a.receiverName}</strong> ({a.receiverPhone}) —{" "}
                    {[a.addressLine, a.ward, a.district, a.city].filter(Boolean).join(", ")}
                    {a.isDefault ? <span className="badge badge-active" style={{ marginLeft: "0.5rem" }}>Mặc định</span> : null}
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem", flexShrink: 0 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEditAddress(a)}>
                      Sửa
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteAddress(a.id)}>
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <hr style={{ margin: "1.25rem 0", borderColor: "var(--border)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <h3 style={{ fontSize: "1rem", margin: 0 }}>
              Lịch sử đơn hàng của khách ({deliveryLogs.length})
            </h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => openAddressPanel(selectedCustomer)}>
              Làm mới
            </button>
          </div>

          {deliveryLogs.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>Khách hàng này chưa có lịch sử đơn hàng nào.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Mã vận đơn</th>
                    <th>Hoạt động</th>
                    <th>Trạng thái</th>
                    <th>Tổng cước</th>
                    <th>Thời gian cập nhật</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveryLogs.map((log) => (
                    <tr key={log.id}>
                      <td><strong>{log.trackingNumber}</strong></td>
                      <td>{log.eventType === "DELIVERY_CREATED" ? "Tạo đơn mới" : "Cập nhật trạng thái"}</td>
                      <td><StatusBadge status={log.status} /></td>
                      <td>{log.totalFee != null ? `${Number(log.totalFee).toLocaleString("vi-VN")} đ` : "-"}</td>
                      <td>{log.processedAt ? new Date(log.processedAt).toLocaleString("vi-VN") : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
