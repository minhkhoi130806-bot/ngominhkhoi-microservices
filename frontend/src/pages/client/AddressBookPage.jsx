import { useEffect, useState } from "react";
import { extractErrorMessage, extractFieldErrors } from "../../services/api";
import { addressService } from "../../services/addressService";
import { customerService } from "../../services/customerService";

const EMPTY_ADDR = {
  receiverName: "",
  receiverPhone: "",
  addressLine: "",
  ward: "",
  district: "",
  city: "",
  isDefault: false,
};

export default function AddressBookPage() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(EMPTY_ADDR);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    customerService
      .getAll()
      .then((list) => {
        setCustomers(list);
        if (list.length > 0) {
          setSelectedCustomerId(String(list[0].id));
        }
      })
      .catch((err) => setError(extractErrorMessage(err, "Không thể tải danh sách khách hàng")));
  }, []);

  useEffect(() => {
    if (!selectedCustomerId) {
      setAddresses([]);
      return;
    }
    loadAddresses(selectedCustomerId);
  }, [selectedCustomerId]);

  async function loadAddresses(cid) {
    try {
      const list = await addressService.getByCustomerId(cid);
      setAddresses(list);
    } catch (err) {
      setError(extractErrorMessage(err, "Không tải được sổ địa chỉ"));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});

    try {
      if (editingId) {
        await addressService.update(editingId, form);
        setSuccess("Cập nhật địa chỉ thành công.");
      } else {
        await addressService.create(selectedCustomerId, form);
        setSuccess("Thêm địa chỉ mới thành công.");
      }
      setForm(EMPTY_ADDR);
      setEditingId(null);
      loadAddresses(selectedCustomerId);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể lưu địa chỉ"));
      setFieldErrors(extractFieldErrors(err));
    }
  }

  function handleEdit(addr) {
    setEditingId(addr.id);
    setForm({
      receiverName: addr.receiverName || "",
      receiverPhone: addr.receiverPhone || "",
      addressLine: addr.addressLine || "",
      ward: addr.ward || "",
      district: addr.district || "",
      city: addr.city || "",
      isDefault: Boolean(addr.isDefault),
    });
    setError("");
    setSuccess("");
    setFieldErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSetDefault(addr) {
    setError("");
    setSuccess("");
    try {
      await addressService.update(addr.id, {
        receiverName: addr.receiverName,
        receiverPhone: addr.receiverPhone,
        addressLine: addr.addressLine,
        ward: addr.ward || "",
        district: addr.district || "",
        city: addr.city || "",
        isDefault: true,
      });
      setSuccess(`Đã đặt địa chỉ của "${addr.receiverName}" làm mặc định.`);
      loadAddresses(selectedCustomerId);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể đặt địa chỉ mặc định"));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Bạn có chắc muốn xóa địa chỉ này?")) return;
    setError("");
    setSuccess("");
    try {
      await addressService.remove(id);
      setSuccess("Đã xóa địa chỉ.");
      loadAddresses(selectedCustomerId);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa địa chỉ"));
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div className="card">
        <h1 style={{ fontSize: "1.5rem", marginBottom: "0.35rem" }}>Sổ địa chỉ giao nhận</h1>
        <p style={{ color: "var(--text-muted)", marginTop: 0 }}>
          Quản lý danh bạ địa chỉ người nhận theo khách hàng để dùng nhanh khi tạo đơn giao hàng.
        </p>

        <div className="form-group" style={{ maxWidth: "420px", marginTop: "0.75rem" }}>
          <label className="form-label" htmlFor="addrCust">Chọn khách hàng</label>
          <select
            id="addrCust"
            className="form-control"
            value={selectedCustomerId}
            onChange={(e) => {
              setSelectedCustomerId(e.target.value);
              setEditingId(null);
              setForm(EMPTY_ADDR);
            }}
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} - {c.fullName} ({c.phone})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>
            {editingId ? `Cập nhật địa chỉ #${editingId}` : "Thêm địa chỉ mới"}
          </h2>

          {error ? <div className="alert alert-error">{error}</div> : null}
          {success ? <div className="alert alert-success">{success}</div> : null}

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Tên người nhận *</label>
              <input
                className="form-control"
                value={form.receiverName}
                onChange={(e) => setForm({ ...form, receiverName: e.target.value })}
                required
              />
              {fieldErrors.receiverName ? <small style={{ color: "var(--danger)" }}>{fieldErrors.receiverName}</small> : null}
            </div>

            <div className="form-group">
              <label className="form-label">SĐT người nhận *</label>
              <input
                className="form-control"
                value={form.receiverPhone}
                onChange={(e) => setForm({ ...form, receiverPhone: e.target.value })}
                placeholder="0901234567"
                required
              />
              {fieldErrors.receiverPhone ? <small style={{ color: "var(--danger)" }}>{fieldErrors.receiverPhone}</small> : null}
            </div>

            <div className="form-group full-width">
              <label className="form-label">Số nhà, tên đường *</label>
              <input
                className="form-control"
                value={form.addressLine}
                onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                placeholder="VD: 227 Nguyễn Văn Cừ"
                required
              />
              {fieldErrors.addressLine ? <small style={{ color: "var(--danger)" }}>{fieldErrors.addressLine}</small> : null}
            </div>

            <div className="form-group">
              <label className="form-label">Phường / Xã</label>
              <input
                className="form-control"
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
                placeholder="VD: Phường 4"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Quận / Huyện</label>
              <input
                className="form-control"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="VD: Quận 5"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tỉnh / Thành phố</label>
              <input
                className="form-control"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="VD: TP. Hồ Chí Minh"
              />
            </div>

            <div className="form-group full-width" style={{ flexDirection: "row", alignItems: "center", gap: "0.5rem" }}>
              <input
                id="isDefaultAddr"
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                style={{ width: "18px", height: "18px" }}
              />
              <label htmlFor="isDefaultAddr" className="form-label" style={{ margin: 0 }}>
                Đặt làm địa chỉ mặc định
              </label>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.6rem", marginTop: "1rem" }}>
            <button type="submit" className="btn btn-primary" disabled={!selectedCustomerId}>
              {editingId ? "Lưu thay đổi" : "Thêm địa chỉ"}
            </button>
            {editingId ? (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_ADDR);
                  setFieldErrors({});
                }}
              >
                Hủy sửa
              </button>
            ) : null}
          </div>
        </form>

        <div className="card">
          <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>Danh sách địa chỉ ({addresses.length})</h2>
          {addresses.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>Khách hàng này chưa có địa chỉ nào.</p>
          ) : (
            <div style={{ display: "grid", gap: "0.75rem" }}>
              {addresses.map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: "0.85rem",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border)",
                    background: a.isDefault ? "var(--primary-soft)" : "#ffffff",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <strong>
                      {a.receiverName} — {a.receiverPhone}
                    </strong>
                    {a.isDefault ? <span className="badge badge-active">Mặc định</span> : null}
                  </div>
                  <p style={{ margin: "0.35rem 0 0.75rem", color: "var(--text-muted)" }}>
                    {[a.addressLine, a.ward, a.district, a.city].filter(Boolean).join(", ")}
                  </p>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(a)}>
                      Sửa địa chỉ
                    </button>
                    {!a.isDefault ? (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleSetDefault(a)}>
                        Đặt mặc định
                      </button>
                    ) : null}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
