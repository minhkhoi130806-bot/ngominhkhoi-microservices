import { useEffect, useState } from "react";
import { extractErrorMessage, extractFieldErrors } from "../../services/api";
import { serviceTypeService } from "../../services/serviceTypeService";
import { formatCurrency } from "../../utils/formatters";

const EMPTY_FORM = {
  name: "",
  code: "",
  basePrice: "",
  pricePerKg: "",
  estimatedHours: "",
  description: "",
};

export default function AdminServiceTypesPage() {
  const [serviceTypes, setServiceTypes] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadServiceTypes();
  }, []);

  async function loadServiceTypes() {
    try {
      const list = await serviceTypeService.getAll();
      setServiceTypes(list);
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tải danh sách gói dịch vụ"));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});

    const payload = {
      name: form.name,
      code: form.code.trim().toUpperCase(),
      basePrice: form.basePrice === "" ? null : Number(form.basePrice),
      pricePerKg: form.pricePerKg === "" ? null : Number(form.pricePerKg),
      estimatedHours: form.estimatedHours === "" ? null : Number(form.estimatedHours),
      description: form.description,
    };

    try {
      if (editingId) {
        await serviceTypeService.update(editingId, payload);
        setSuccess("Cập nhật gói dịch vụ thành công.");
      } else {
        await serviceTypeService.create(payload);
        setSuccess("Thêm gói dịch vụ mới thành công.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadServiceTypes();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể lưu gói dịch vụ"));
      setFieldErrors(extractFieldErrors(err));
    }
  }

  function handleEdit(st) {
    setEditingId(st.id);
    setForm({
      name: st.name || "",
      code: st.code || "",
      basePrice: st.basePrice ?? "",
      pricePerKg: st.pricePerKg ?? "",
      estimatedHours: st.estimatedHours ?? "",
      description: st.description || "",
    });
    setError("");
    setSuccess("");
    setFieldErrors({});
  }

  async function handleDelete(id) {
    if (!window.confirm(`Xóa gói dịch vụ #${id}?`)) return;
    setError("");
    setSuccess("");
    try {
      await serviceTypeService.remove(id);
      setSuccess("Đã xóa gói dịch vụ.");
      loadServiceTypes();
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể xóa gói dịch vụ (có thể đang được đơn hàng sử dụng)"));
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div>
        <h1 style={{ fontSize: "1.55rem", marginBottom: "0.2rem" }}>Quản lý gói dịch vụ vận chuyển</h1>
        <p style={{ color: "var(--text-muted)", margin: 0 }}>
          Cấu hình bảng giá cơ bản, đơn giá theo kg và thời gian giao dự kiến (Delivery Service)
        </p>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ fontSize: "1.15rem", marginBottom: "0.85rem" }}>
          {editingId ? `Chỉnh sửa gói dịch vụ #${editingId}` : "Thêm gói dịch vụ mới"}
        </h2>

        {error ? <div className="alert alert-error">{error}</div> : null}
        {success ? <div className="alert alert-success">{success}</div> : null}

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Tên gói dịch vụ *</label>
            <input
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="VD: Giao hàng nhanh 24h"
              required
            />
            {fieldErrors.name ? <small style={{ color: "var(--danger)" }}>{fieldErrors.name}</small> : null}
          </div>

          <div className="form-group">
            <label className="form-label">Mã dịch vụ (chữ in hoa) *</label>
            <input
              className="form-control"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="VD: EXPRESS"
              required
            />
            {fieldErrors.code ? <small style={{ color: "var(--danger)" }}>{fieldErrors.code}</small> : null}
          </div>

          <div className="form-group">
            <label className="form-label">Cước cơ bản (VNĐ) *</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              required
            />
            {fieldErrors.basePrice ? <small style={{ color: "var(--danger)" }}>{fieldErrors.basePrice}</small> : null}
          </div>

          <div className="form-group">
            <label className="form-label">Phụ phí / kg (VNĐ)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={form.pricePerKg}
              onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })}
            />
            {fieldErrors.pricePerKg ? <small style={{ color: "var(--danger)" }}>{fieldErrors.pricePerKg}</small> : null}
          </div>

          <div className="form-group">
            <label className="form-label">Thời gian giao dự kiến (giờ)</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.estimatedHours}
              onChange={(e) => setForm({ ...form, estimatedHours: e.target.value })}
            />
            {fieldErrors.estimatedHours ? <small style={{ color: "var(--danger)" }}>{fieldErrors.estimatedHours}</small> : null}
          </div>

          <div className="form-group full-width">
            <label className="form-label">Mô tả</label>
            <input
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", marginTop: "1rem" }}>
          <button type="submit" className="btn btn-primary">
            {editingId ? "Cập nhật gói dịch vụ" : "Thêm gói dịch vụ"}
          </button>
          {editingId ? (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setFieldErrors({});
              }}
            >
              Hủy
            </button>
          ) : null}
        </div>
      </form>

      <div className="card">
        <h2 style={{ fontSize: "1.15rem", marginBottom: "1rem" }}>Danh sách gói dịch vụ ({serviceTypes.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Mã</th>
                <th>Tên gói dịch vụ</th>
                <th>Cước cơ bản</th>
                <th>Giá / kg</th>
                <th>Dự kiến</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {serviceTypes.map((st) => (
                <tr key={st.id}>
                  <td>#{st.id}</td>
                  <td><span className="badge badge-picked">{st.code}</span></td>
                  <td>
                    <strong>{st.name}</strong>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{st.description}</div>
                  </td>
                  <td>{formatCurrency(st.basePrice)}</td>
                  <td>{formatCurrency(st.pricePerKg)}</td>
                  <td>{st.estimatedHours ? `${st.estimatedHours} giờ` : "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(st)}>
                        Sửa
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(st.id)}>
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
    </div>
  );
}
