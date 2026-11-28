# Đồ Án Lập Trình Web 3 - Spring Boot & Microservices

## Đề tài: Hệ Thống Quản Lý Vận Chuyển / Giao Hàng (Delivery Management System)
**Sinh viên thực hiện:** Ngô Minh Khôi

---

## 1. Cấu trúc dự án
```
ngominhkhoi-microservices/
├── backend/
│   ├── customer-service/     (Port: 8081 - Quản lý thông tin & địa chỉ khách hàng)
│   └── delivery-service/     (Port: 8082 - Quản lý loại dịch vụ & đơn giao hàng)
├── frontend/
│   ├── admin/                (Giao diện quản trị)
│   └── client/               (Giao diện khách hàng)
├── .gitignore
└── README.md
```

## 2. Danh sách Microservices (Lab 02)
1. **Customer Service** (Cổng `8081`):
   - Database: `customer_db` (MySQL)
   - Entities: `Customer`, `CustomerAddress`
   - APIs: CRUD khách hàng và danh sách địa chỉ nhận hàng.

2. **Delivery Service** (Cổng `8082`):
   - Database: `delivery_db` (Microsoft SQL Server)
   - Entities: `ServiceType`, `Delivery`
   - APIs: CRUD các gói dịch vụ vận chuyển và đơn giao hàng.
