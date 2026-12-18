import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, loginMock, MOCK_ACCOUNTS, switchMockRole } from "../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("123");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const user = loginMock(username, password);
      setCurrentUser(user);
      setSuccess(`Đăng nhập giả lập thành công: ${user.fullName} (${user.role})`);
      setTimeout(() => {
        navigate(user.role === "Admin" ? "/admin" : "/");
      }, 600);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleQuickSwitch(role) {
    const user = switchMockRole(role);
    setCurrentUser(user);
    setError("");
    setSuccess(`Đã chuyển sang vai trò: ${user.fullName} (${user.role})`);
  }

  return (
    <div className="container" style={{ maxWidth: "520px", padding: "2rem 1rem" }}>
      <div className="card">
        <h2 style={{ marginBottom: "0.5rem" }}>Đăng nhập giả lập (Mock Auth)</h2>
        <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1rem" }}>
          Tài khoản hiện tại: <strong>{currentUser.fullName}</strong> ({currentUser.role})
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="form-grid" style={{ display: "grid", gap: "0.9rem" }}>
          <label>
            <span>Tên đăng nhập</span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin / customer / driver"
              required
            />
          </label>
          <label>
            <span>Mật khẩu</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="123"
              required
            />
          </label>
          <button type="submit" className="btn btn-primary">
            Đăng nhập
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", borderTop: "1px solid #e2e8f0", paddingTop: "1rem" }}>
          <p style={{ fontSize: "0.85rem", color: "#475569", marginBottom: "0.6rem" }}>
            Chọn nhanh vai trò kiểm thử (mật khẩu mặc định: <code>123</code>):
          </p>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {MOCK_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                className="btn btn-secondary"
                onClick={() => handleQuickSwitch(acc.role)}
              >
                {acc.role} ({acc.username})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
