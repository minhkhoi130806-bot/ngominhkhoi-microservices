import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { extractErrorMessage } from "../../services/api";
import { addressService } from "../../services/addressService";
import { customerService } from "../../services/customerService";
import { deliveryService } from "../../services/deliveryService";
import { serviceTypeService } from "../../services/serviceTypeService";
import { formatCurrency } from "../../utils/formatters";

export default function CreateDeliveryPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customerId: "",
    serviceTypeId: searchParams.get("serviceTypeId") || "",
    addressId: "",
    senderName: "",
    senderPhone: "",
    senderAddress: "",
    receiverName: "",
    receiverPhone: "",
    receiverAddress: "",
    weightKg: "1.5",
    note: "",
  });

  useEffect(() => {
    let active = true;
    Promise.all([customerService.getAll(), serviceTypeService.getAll()])
      .then(([custData, stData]) => {
        if (!active) return;
        setCustomers(custData);
        setServiceTypes(stData);

        const firstActiveCustomer = custData.find((c) => c.status !== "INACTIVE") || custData[0];
        const preselectedServiceId = searchParams.get("serviceTypeId") || (stData[0]?.id ? String(stData[0].id) : "");

        setForm((prev) => ({
          ...prev,
          customerId: firstActiveCustomer ? String(firstActiveCustomer.id) : "",
          senderName: firstActiveCustomer ? firstActiveCustomer.fullName : "",
          senderPhone: firstActiveCustomer ? firstActiveCustomer.phone : "",
          serviceTypeId: preselectedServiceId,
        }));
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải dữ liệu khách hàng hoặc gói dịch vụ"));
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  useEffect(() => {
    if (!form.customerId) {
      setAddresses([]);
      return;
    }
    let active = true;
    addressService
      .getByCustomerId(form.customerId)
      .then((addrList) => {
        if (!active) return;
        setAddresses(addrList);
        const defaultAddr = addrList.find((a) => a.isDefault) || addrList[0];
        if (defaultAddr) {
          const fullAddr = [defaultAddr.addressLine, defaultAddr.ward, defaultAddr.district, defaultAddr.city]
            .filter(Boolean)
            .join(", ");
          setForm((prev) => ({
            ...prev,
            addressId: String(defaultAddr.id),
            receiverName: defaultAddr.receiverName || "",
            receiverPhone: defaultAddr.receiverPhone || "",
            receiverAddress: fullAddr,
          }));
        } else {
          setForm((prev) => ({
            ...prev,
            addressId: "",
            receiverName: "",
            receiverPhone: "",
            receiverAddress: "",
          }));
        }
      })
      .catch(() => {
        if (active) setAddresses([]);
      });
    return () => {
      active = false;
    };
  }, [form.customerId]);

  const selectedService = useMemo(
    () => serviceTypes.find((s) => String(s.id) === String(form.serviceTypeId)),
    [serviceTypes, form.serviceTypeId]
  );

  const estimatedFee = useMemo(() => {
    if (!selectedService) return 0;
    const base = Number(selectedService.basePrice || 0);
    const perKg = Number(selectedService.pricePerKg || 0);
    const weight = Number(form.weightKg || 0);
    if (Number.isNaN(weight) || weight <= 0) return base;
    return base + perKg * weight;
  }, [selectedService, form.weightKg]);

  function handleCustomerChange(e) {
    const cid = e.target.value;
    const cust = customers.find((c) => String(c.id) === cid);
    setForm((prev) => ({
      ...prev,
      customerId: cid,
      senderName: cust ? cust.fullName : "",
      senderPhone: cust ? cust.phone : "",
    }));
  }

  function handleAddressSelect(e) {
    const aid = e.target.value;
    if (!aid) {
      setForm((prev) => ({ ...prev, addressId: "" }));
      return;
    }
    const addr = addresses.find((a) => String(a.id) === aid);
    if (addr) {
      const fullAddr = [addr.addressLine, addr.ward, addr.district, addr.city].filter(Boolean).join(", ");
      setForm((prev) => ({
        ...prev,
        addressId: aid,
        receiverName: addr.receiverName || "",
        receiverPhone: addr.receiverPhone || "",
        receiverAddress: fullAddr,
      }));
    }
  }

  function handleReceiverCustomerSelect(e) {
    const cid = e.target.value;
    if (!cid) return;
    const cust = customers.find((c) => String(c.id) === cid);
    if (!cust) return;
    const defaultAddr = (cust.addresses || []).find((a) => a.isDefault) || (cust.addresses || [])[0];
    const fullAddr = defaultAddr
      ? [defaultAddr.addressLine, defaultAddr.ward, defaultAddr.district, defaultAddr.city].filter(Boolean).join(", ")
      : "";
    setForm((prev) => ({
      ...prev,
      addressId: "",
      receiverName: cust.fullName || "",
      receiverPhone: cust.phone || "",
      receiverAddress: fullAddr || prev.receiverAddress,
    }));
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.customerId || !form.serviceTypeId) {
      setError("Vui lòng chọn khách hàng và gói dịch vụ vận chuyển.");
      return;
    }

    const payload = {
      customerId: Number(form.customerId),
      serviceTypeId: Number(form.serviceTypeId),
      addressId: form.addressId ? Number(form.addressId) : null,
      senderName: form.senderName,
      senderPhone: form.senderPhone,
      senderAddress: form.senderAddress,
      receiverName: form.receiverName,
      receiverPhone: form.receiverPhone,
      receiverAddress: form.receiverAddress,
      weightKg: Number(form.weightKg),
      note: form.note,
    };

    try {
      setSubmitting(true);
      const created = await deliveryService.create(payload);
      navigate("/delivery-success", { state: { delivery: created } });
    } catch (err) {
      setError(extractErrorMessage(err, "Không thể tạo đơn giao hàng"));
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingInit) {
    return <div className="card">Đang tải dữ liệu khách hàng và gói dịch vụ...</div>;
  }

  return (
    <div className="grid-2" style={{ alignItems: "start" }}>
      <form className="card" onSubmit={handleSubmit}>
        <h1 style={{ fontSize: "1.5rem", marginBottom: "0.35rem" }}>Tạo đơn giao hàng mới</h1>
        <p style={{ color: "var(--text-muted)", marginTop: 0, marginBottom: "1.25rem" }}>
          Delivery Service sẽ kiểm tra khách hàng qua RestClient từ Customer Service và tự động tính cước.
        </p>

        {error ? <div className="alert alert-error">{error}</div> : null}

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="customerId">Khách hàng *</label>
            <select
              id="customerId"
              name="customerId"
              className="form-control"
              value={form.customerId}
              onChange={handleCustomerChange}
              required
            >
              <option value="">-- Chọn khách hàng --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} - {c.fullName} ({c.phone}) [{c.status}]
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="serviceTypeId">Gói dịch vụ vận chuyển *</label>
            <select
              id="serviceTypeId"
              name="serviceTypeId"
              className="form-control"
              value={form.serviceTypeId}
              onChange={handleChange}
              required
            >
              <option value="">-- Chọn gói cước --</option>
              {serviceTypes.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.code}) - {formatCurrency(st.basePrice)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="senderName">Tên người gửi</label>
            <input
              id="senderName"
              name="senderName"
              className="form-control"
              value={form.senderName}
              onChange={handleChange}
              placeholder="Tự động lấy theo khách hàng"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="senderPhone">SĐT người gửi</label>
            <input
              id="senderPhone"
              name="senderPhone"
              className="form-control"
              value={form.senderPhone}
              onChange={handleChange}
              placeholder="0901234567"
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="senderAddress">Địa chỉ lấy hàng (người gửi) *</label>
            <input
              id="senderAddress"
              name="senderAddress"
              className="form-control"
              value={form.senderAddress}
              onChange={handleChange}
              placeholder="VD: 227 Nguyễn Văn Cừ, Phường 4, Quận 5, TP.HCM"
              required
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="receiverCustomerId">Chọn nhanh người nhận từ danh sách khách hàng</label>
            <select
              id="receiverCustomerId"
              className="form-control"
              defaultValue=""
              onChange={handleReceiverCustomerSelect}
            >
              <option value="">-- Chọn khách hàng khác làm người nhận (tùy chọn) --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} - {c.fullName} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="addressId">Chọn nhanh từ sổ địa chỉ người nhận</label>
            <select
              id="addressId"
              name="addressId"
              className="form-control"
              value={form.addressId}
              onChange={handleAddressSelect}
            >
              <option value="">-- Nhập tay hoặc chọn địa chỉ đã lưu --</option>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.receiverName} ({a.receiverPhone}) — {a.addressLine}, {a.district}, {a.city}
                  {a.isDefault ? " [Mặc định]" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="receiverName">Tên người nhận *</label>
            <input
              id="receiverName"
              name="receiverName"
              className="form-control"
              value={form.receiverName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="receiverPhone">SĐT người nhận *</label>
            <input
              id="receiverPhone"
              name="receiverPhone"
              className="form-control"
              value={form.receiverPhone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="receiverAddress">Địa chỉ giao hàng (người nhận) *</label>
            <input
              id="receiverAddress"
              name="receiverAddress"
              className="form-control"
              value={form.receiverAddress}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="weightKg">Khối lượng (kg) *</label>
            <input
              id="weightKg"
              name="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              className="form-control"
              value={form.weightKg}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="note">Ghi chú đơn hàng</label>
            <textarea
              id="note"
              name="note"
              className="form-control"
              value={form.note}
              onChange={handleChange}
              placeholder="Ví dụ: Hàng dễ vỡ, gọi trước khi giao..."
            />
          </div>
        </div>

        <div style={{ marginTop: "1.25rem" }}>
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: "100%" }}>
            {submitting ? "Đang tạo đơn giao hàng..." : "Xác nhận tạo đơn giao hàng"}
          </button>
        </div>
      </form>

      <aside className="card" style={{ position: "sticky", top: "90px" }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>Tóm tắt cước phí dự kiến</h2>

        {selectedService ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Gói dịch vụ:</span>
              <strong>{selectedService.name}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Cước cơ bản:</span>
              <span>{formatCurrency(selectedService.basePrice)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Đơn giá / kg:</span>
              <span>{formatCurrency(selectedService.pricePerKg)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Khối lượng:</span>
              <span>{form.weightKg || 0} kg</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Thời gian dự kiến:</span>
              <span>~{selectedService.estimatedHours || 24} giờ</span>
            </div>
            <div
              style={{
                borderTop: "1px solid var(--border)",
                paddingTop: "0.85rem",
                marginTop: "0.35rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <strong>Tổng cước ước tính:</strong>
              <strong style={{ fontSize: "1.4rem", color: "var(--accent)" }}>
                {formatCurrency(estimatedFee)}
              </strong>
            </div>
          </div>
        ) : (
          <p style={{ color: "var(--text-muted)" }}>Chọn gói dịch vụ để xem ước tính cước phí.</p>
        )}
      </aside>
    </div>
  );
}
