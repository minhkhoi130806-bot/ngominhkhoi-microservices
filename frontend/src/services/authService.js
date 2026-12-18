const STORAGE_KEY = "swiftship_mock_user";

export const MOCK_ACCOUNTS = [
  {
    id: 1,
    username: "admin",
    password: "123",
    fullName: "Quản trị viên",
    role: "Admin",
  },
  {
    id: 2,
    username: "customer",
    password: "123",
    fullName: "Nguyễn Văn An (Khách hàng)",
    role: "Customer",
  },
  {
    id: 3,
    username: "driver",
    password: "123",
    fullName: "Trần Văn Tài (Tài xế)",
    role: "Driver",
  },
];

const DEFAULT_USER = MOCK_ACCOUNTS[0];

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_USER;
}

export function loginMock(username, password) {
  const matched = MOCK_ACCOUNTS.find(
    (acc) => acc.username === username.trim() && acc.password === password
  );
  if (!matched) {
    throw new Error("Tài khoản hoặc mật khẩu giả lập không đúng (gợi ý: admin / 123)");
  }
  const { password: _pwd, ...safeUser } = matched;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function switchMockRole(role) {
  const matched = MOCK_ACCOUNTS.find((acc) => acc.role === role) || DEFAULT_USER;
  const { password: _pwd, ...safeUser } = matched;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function logoutMock() {
  localStorage.removeItem(STORAGE_KEY);
  return DEFAULT_USER;
}
