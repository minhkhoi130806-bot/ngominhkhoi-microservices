import { formatCurrency } from "../utils/formatters";

export default function ServiceTypeCard({ serviceType, onSelect }) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.9rem" }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
          <span className="badge badge-picked">{serviceType.code}</span>
          {serviceType.estimatedHours ? (
            <span style={{ fontSize: "0.88rem", color: "var(--text-muted)", fontWeight: 600 }}>
              ~{serviceType.estimatedHours} giờ
            </span>
          ) : null}
        </div>
        <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>{serviceType.name}</h3>
        <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "0.95rem" }}>
          {serviceType.description || "Dịch vụ vận chuyển nhanh chóng và an toàn."}
        </p>
      </div>

      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.85rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem" }}>
          <span style={{ color: "var(--text-muted)" }}>Cước cơ bản</span>
          <strong style={{ color: "var(--primary)", fontSize: "1.05rem" }}>
            {formatCurrency(serviceType.basePrice)}
          </strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: onSelect ? "0.9rem" : 0 }}>
          <span style={{ color: "var(--text-muted)" }}>Phụ phí / kg</span>
          <strong>{formatCurrency(serviceType.pricePerKg)}</strong>
        </div>
        {onSelect ? (
          <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={() => onSelect(serviceType)}>
            Chọn gói này
          </button>
        ) : null}
      </div>
    </div>
  );
}
