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
      setSuccess(`Xin chào ${user.fullName}! Bạn đã đăng nhập thành công.`);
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
    setSuccess(`Đã chuyển sang tài khoản: ${user.fullName}.`);
  }

  return (
    <div style={{ maxWidth: "480px", margin: "1.5rem auto" }}>
      <div className="card">
        <h1 style={{ fontSize: "1.45rem", marginBottom: "0.35rem" }}>Đăng nhập tài khoản</h1>
        <p style={{ color: "var(--text-muted)", marginTop: 0, marginBottom: "1.25rem" }}>
          Tài khoản hiện tại: <strong>{currentUser.fullName}</strong>
        </p>

        {error ? <div className="alert alert-error">{error}</div> : null}
        {success ? <div className="alert alert-success">{success}</div> : null}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-username">Tên đăng nhập</label>
            <input
              id="login-username"
              className="form-control"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập admin, customer hoặc driver"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Mật khẩu</label>
            <input
              id="login-password"
              className="form-control"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu (mặc định: 123)"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Đăng nhập
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
          <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: 0, marginBottom: "0.75rem" }}>
            Chọn nhanh vai trò sử dụng (mật khẩu mặc định: <code>123</code>):
          </p>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {MOCK_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleQuickSwitch(acc.role)}
              >
                {acc.fullName.split("(")[0].trim()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
