import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ServiceTypeCard from "../../components/ServiceTypeCard";
import { extractErrorMessage } from "../../services/api";
import { serviceTypeService } from "../../services/serviceTypeService";

export default function HomePage() {
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    serviceTypeService
      .getAll()
      .then((data) => {
        if (active) setServiceTypes(data);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, "Không thể tải danh sách gói dịch vụ"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>Giao hàng nhanh chóng, minh bạch cước phí</h1>
        <p>
          Nền tảng quản lý vận chuyển Microservices kết nối trực tiếp Customer Service và Delivery Service.
          Ước tính cước tức thì, chọn nhanh sổ địa chỉ và theo dõi vận đơn mọi lúc.
        </p>
        <div className="hero-actions">
          <Link to="/create-delivery" className="btn btn-accent">
            Tạo đơn giao hàng ngay
          </Link>
          <Link to="/tracking" className="btn btn-outline-light">
            Tra cứu vận đơn
          </Link>
        </div>
      </section>

      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
          <div>
            <h2 style={{ marginBottom: "0.2rem" }}>Các gói dịch vụ vận chuyển</h2>
            <p style={{ color: "var(--text-muted)", margin: 0 }}>
              Chọn gói cước phù hợp để ước tính phí và tạo vận đơn ngay
            </p>
          </div>
          <Link to="/create-delivery" className="btn btn-outline">
            Đi tới trang tạo đơn →
          </Link>
        </div>

        {error ? <div className="alert alert-error">{error}</div> : null}

        {loading ? (
          <div className="card">Đang tải danh sách gói dịch vụ...</div>
        ) : serviceTypes.length === 0 ? (
          <div className="card">Chưa có gói dịch vụ nào trong hệ thống.</div>
        ) : (
          <div className="grid-cards">
            {serviceTypes.map((st) => (
              <ServiceTypeCard
                key={st.id}
                serviceType={st}
                onSelect={(item) => navigate(`/create-delivery?serviceTypeId=${item.id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
