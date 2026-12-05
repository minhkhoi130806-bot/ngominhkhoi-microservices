# Đồ Án Lập Trình Web 3 - Spring Boot & Microservices

## Đề tài: Hệ Thống Quản Lý Vận Chuyển / Giao Hàng (SwiftShip Express)
**Sinh viên thực hiện:** Ngô Minh Khôi

---

## 1. Cấu trúc dự án
```
ngominhkhoi-microservices/
├── backend/
│   ├── customer-service/     (Port: 8081 - MySQL: customer_db)
│   └── delivery-service/     (Port: 8082 - SQL Server: delivery_db)
├── database/
│   ├── customer_db_seed.sql  (Dữ liệu mẫu cho MySQL)
│   └── delivery_db_seed.sql  (Dữ liệu mẫu cho SQL Server)
├── frontend/                 (ReactJS + Vite + Axios + React Router - Port: 5173)
├── postman_collection_lab02.json
├── postman_collection_lab03.json
├── .gitignore
└── README.md
```

## 2. Chức năng đã hoàn thành (Lab 02 & Lab 03)
1. **Customer Service** (Cổng `8081` - MySQL `customer_db`):
   - DTO (`CustomerRequest`, `CustomerResponse`, `CustomerAddressRequest`, `CustomerAddressResponse`), Jakarta Validation và `GlobalExceptionHandler`.
   - Cấu hình CORS tập trung (`CorsConfig`).
   - REST API CRUD khách hàng (`/api/customers`) và sổ địa chỉ (`/api/customer-addresses`).
2. **Delivery Service** (Cổng `8082` - SQL Server `delivery_db`):
   - DTO (`ServiceTypeRequest/Response`, `DeliveryRequest/Response`, `DeliveryStatusRequest`), Jakarta Validation và `GlobalExceptionHandler`.
   - Giao tiếp đồng bộ bằng **RestClient** (`CustomerClient`) gọi Customer Service để kiểm tra khách hàng, lấy thông tin địa chỉ nhận và xử lý lỗi liên service (`404`, `503`, `502`).
   - Tự động tính tổng cước (`basePrice + weightKg * pricePerKg`) và sinh mã vận đơn `DEL-XXXXXX`.
   - Cấu hình CORS tập trung (`CorsConfig`).
3. **Frontend ReactJS** (Cổng `5173`):
   - **Client (`/`, `/create-delivery`, `/tracking`, `/addresses`, `/delivery-success`)**: Xem gói dịch vụ, tạo đơn giao hàng liên Microservices kèm tính cước tự động, tra cứu vận đơn và quản lý sổ địa chỉ.
   - **Admin (`/admin`, `/admin/customers`, `/admin/service-types`, `/admin/deliveries`)**: Dashboard thống kê và CRUD đầy đủ khách hàng, sổ địa chỉ, gói dịch vụ và điều phối trạng thái đơn giao hàng.
