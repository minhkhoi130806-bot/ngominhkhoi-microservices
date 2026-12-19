import axios from "axios";

export const customerApi = axios.create({
  baseURL: import.meta.env.VITE_CUSTOMER_API_URL || "http://localhost:8081/api",
  timeout: 10000,
});

export const deliveryApi = axios.create({
  baseURL: import.meta.env.VITE_DELIVERY_API_URL || "http://localhost:8082/api",
  timeout: 10000,
});

export const driverApi = axios.create({
  baseURL: import.meta.env.VITE_DRIVER_API_URL || "http://localhost:8083/api",
  timeout: 10000,
});

export function extractErrorMessage(error, fallback = "Đã có lỗi xảy ra, vui lòng thử lại") {
  if (!error?.response) {
    if (error?.code === "ECONNABORTED") {
      return "Hệ thống phản hồi chậm, vui lòng thử lại sau ít phút.";
    }
    if (error?.message === "Network Error") {
      return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối hoặc dịch vụ đang chạy.";
    }
    return error?.message || fallback;
  }
  const data = error.response.data;
  if (!data) {
    return fallback;
  }
  if (typeof data === "string") {
    return data;
  }
  if (data.errors && typeof data.errors === "object") {
    const details = Object.values(data.errors).join("; ");
    return details ? `${data.message || fallback}: ${details}` : data.message || fallback;
  }
  return data.message || fallback;
}

export function extractFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  return errors && typeof errors === "object" ? errors : {};
}
