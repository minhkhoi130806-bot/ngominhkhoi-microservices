# Đồ Án Lập Trình Web 3 - Spring Boot & Microservices (Giai Đoạn 1 - Lab 05)

## 1. Thông tin sinh viên & Đề tài
- **Sinh viên thực hiện:** Ngô Minh Khôi
- **MSSV:** 2124110139
- **Đề tài:** Hệ thống Quản lý Vận chuyển / Giao hàng (**SwiftShip Express**)

## 2. Danh sách Microservices, Port và Database
| Thành phần | Port | Database / Công nghệ | Chức năng chính |
| :--- | :---: | :--- | :--- |
| `customer-service` | `8081` | MySQL (`customer_db`) | Quản lý khách hàng, sổ địa chỉ, lưu lịch sử giao hàng từ RabbitMQ |
| `delivery-service` | `8082` | SQL Server (`delivery_db`) | Quản lý gói dịch vụ, đơn giao hàng, gọi `customer-service` & `driver-service`, `@Scheduled` |
| `driver-service` | `8083` | MySQL (`driver_db`) | Quản lý tài xế (CRUD), nhận thông báo phân công giao hàng từ RabbitMQ |
| `frontend` | `5173` | ReactJS + Vite + Axios | Giao diện Client, Admin và Mock Authentication |
| `RabbitMQ` | `5672` / `15672` | RabbitMQ Server | Message Broker trao đổi sự kiện đơn giao hàng & email thông báo |

## 3. Công nghệ sử dụng
- **Backend:** Java, Spring Boot, Spring Data JPA, Spring RestClient, Spring AMQP (RabbitMQ), Jakarta Validation, SLF4J/Logback.
- **Database:** MySQL (Customer Service), Microsoft SQL Server (Delivery Service).
- **Frontend:** ReactJS, React Router, Axios, Vite.
- **Kiểm thử & Tài liệu:** Postman Collection (Lab 02–04), `CHECKLIST.md`, `NgoMinhKhoi_2124110139.xlsx`.

## 4. Các chức năng và quy trình nghiệp vụ đã hoàn thành
1. **CRUD đầy đủ cho 2 Microservices:**
   - `customer-service`: `/api/customers` (có `/search` phân trang), `/api/customer-addresses`, `/api/customers/{id}/delivery-logs`.
   - `delivery-service`: `/api/service-types`, `/api/deliveries` (có `/search` lọc & phân trang, `/tracking/{trackingNumber}`).
2. **Giao tiếp đồng bộ (RestClient):**
   - `delivery-service` gọi `customer-service` kiểm tra trạng thái khách hàng và lấy địa chỉ nhận khi tạo/sửa đơn; xử lý lỗi `404`, `502`, `503`.
3. **Giao tiếp bất đồng bộ (RabbitMQ) & `@Scheduled`:**
   - Gửi sự kiện tạo đơn / cập nhật trạng thái sang `customer-service` (có cơ chế chống xử lý trùng lặp Message).
   - Tác vụ định kỳ `@Scheduled` kiểm tra đơn `PENDING` quá hạn và gửi thông báo qua RabbitMQ.
4. **Quy trình nghiệp vụ chính (End-to-End):**
   - Tiếp nhận đơn (`PENDING`) → Lấy hàng (`PICKED_UP`) → Đang giao (`IN_TRANSIT`) → Hoàn thành (`DELIVERED`) / Hủy (`CANCELLED`).
   - Ràng buộc nghiệp vụ: không cho sửa đơn đã `IN_TRANSIT`/`DELIVERED`/`CANCELLED`, không cho xóa đơn đang giao hoặc đã hoàn thành.
5. **Giao diện Web & Mock Authentication:**
   - Giả lập tài khoản (`authService.js`, trang `/login`) với 3 vai trò `Admin`, `Customer`, `Driver`.
   - Đầy đủ luồng Client (Trang chủ, Tạo đơn tự tính cước, Tra cứu vận đơn, Sổ địa chỉ) và Admin (Dashboard, Quản lý khách hàng, Gói dịch vụ, Điều phối đơn).

> Xem chi tiết tiến độ tại [CHECKLIST.md](./CHECKLIST.md) và bảng kiểm thử tại `NgoMinhKhoi_2124110139.xlsx`.
