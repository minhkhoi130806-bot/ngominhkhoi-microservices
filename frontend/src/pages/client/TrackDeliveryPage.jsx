import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";
import { extractErrorMessage } from "../../services/api";
import { customerService } from "../../services/customerService";
import { deliveryService } from "../../services/deliveryService";
import { formatCurrency, formatDateTime } from "../../utils/formatters";

export default function TrackDeliveryPage() {
  const [searchParams] = useSearchParams();
  const [trackingCode, setTrackingCode] = useState(searchParams.get("code") || "");
  const [trackedDelivery, setTrackedDelivery] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerDeliveries, setCustomerDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    customerService.getAll().then(setCustomers).catch(() => {});
  }, []);

  useEffect(() => {
    const initialCode = searchParams.get("code");
    if (initialCode) {
      handleSearchByCode(initialCode);
    }
  }, [searchParams]);

  async function handleSearchByCode(codeValue) {
    const code = (codeValue ?? trackingCode).trim();
    if (!code) {
      setError("Vui lòng nhập mã vận đơn (ví dụ: DEL-XXXXXXXX).");
      return;
    }
    setError("");
    setTrackedDelivery(null);
    try {
      setLoading(true);
      const data = await deliveryService.getByTrackingNumber(code);
      setTrackedDelivery(data);
    } catch (err) {
      setError(extractErrorMessage(err, "Không tìm thấy vận đơn"));
    } finally {
      setLoading(false);
    }
  }

  async function handleCustomerFilter(e) {
    const cid = e.target.value;
    setSelectedCustomerId(cid);
    if (!cid) {
      setCustomerDeliveries([]);
      return;
    }
    try {
      const list = await deliveryService.getByCustomerId(cid);
      setCustomerDeliveries(list);
    } catch (err) {
      setError(extractErrorMessage(err, "Không tải được danh sách đơn của khách hàng"));
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <section className="card">
        <h1 style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>Tra cứu hành trình vận đơn</h1>
        <p style={{ color: "var(--text-muted)", marginTop: 0 }}>
          Nhập mã vận đơn để kiểm tra tình trạng giao hàng mới nhất của bạn.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchByCode();
          }}
          style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem" }}
        >
          <input
            className="form-control"
            style={{ flex: "1 1 260px" }}
            placeholder="Nhập mã vận đơn (VD: DEL-1A2B3C4D)"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Đang tra cứu..." : "Tra cứu ngay"}
          </button>
        </form>

        {error ? <div className="alert alert-error" style={{ marginTop: "1rem", marginBottom: 0 }}>{error}</div> : null}

        {trackedDelivery ? (
          <div style={{ marginTop: "1.25rem", padding: "1rem", borderRadius: "var(--radius-sm)", background: "var(--primary-soft)", border: "1px solid var(--border-blue)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <strong style={{ fontSize: "1.15rem" }}>Mã vận đơn: {trackedDelivery.trackingNumber}</strong>
              <StatusBadge status={trackedDelivery.status} />
            </div>
            <div style={{ display: "grid", gap: "0.35rem" }}>
              <div><strong>Gói dịch vụ:</strong> {trackedDelivery.serviceTypeName}</div>
              <div><strong>Tài xế giao hàng:</strong> {trackedDelivery.driverName || "Đang điều phối tài xế"}</div>
              <div><strong>Người gửi:</strong> {trackedDelivery.senderName} ({trackedDelivery.senderPhone}) — {trackedDelivery.senderAddress}</div>
              <div><strong>Người nhận:</strong> {trackedDelivery.receiverName} ({trackedDelivery.receiverPhone}) — {trackedDelivery.receiverAddress}</div>
              <div><strong>Khối lượng:</strong> {trackedDelivery.weightKg} kg • <strong>Tổng cước:</strong> {formatCurrency(trackedDelivery.totalFee)}</div>
              <div><strong>Cập nhật lúc:</strong> {formatDateTime(trackedDelivery.updatedAt)}</div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="card">
        <h2 style={{ fontSize: "1.25rem", marginBottom: "0.75rem" }}>Lịch sử đơn hàng theo khách hàng</h2>
        <div className="form-group" style={{ maxWidth: "420px", marginBottom: "1rem" }}>
          <label className="form-label" htmlFor="custFilter">Chọn khách hàng</label>
          <select id="custFilter" className="form-control" value={selectedCustomerId} onChange={handleCustomerFilter}>
            <option value="">-- Chọn khách hàng để xem đơn đã tạo --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} - {c.fullName} ({c.phone})
              </option>
            ))}
          </select>
        </div>

        {selectedCustomerId ? (
          customerDeliveries.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>Khách hàng này chưa có đơn giao hàng nào.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Mã vận đơn</th>
                    <th>Gói dịch vụ</th>
                    <th>Người nhận</th>
                    <th>Khối lượng</th>
                    <th>Tổng cước</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                  </tr>
                </thead>
                <tbody>
                  {customerDeliveries.map((d) => (
                    <tr key={d.id}>
                      <td><strong>{d.trackingNumber}</strong></td>
                      <td>{d.serviceTypeName}</td>
                      <td>{d.receiverName} ({d.receiverPhone})</td>
                      <td>{d.weightKg} kg</td>
                      <td>{formatCurrency(d.totalFee)}</td>
                      <td><StatusBadge status={d.status} /></td>
                      <td>{formatDateTime(d.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}
      </section>
    </div>
  );
}
