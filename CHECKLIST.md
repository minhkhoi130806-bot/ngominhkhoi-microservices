# Checklist Tiến Độ Đồ Án Giai Đoạn 1 (Lab 05)
**Đề tài:** Hệ thống Quản lý Vận chuyển / Giao hàng (SwiftShip Express)  
**Sinh viên:** Ngô Minh Khôi - MSSV: 2124110139

---

## 1. Kiến trúc & Microservices (Câu A)
| Thành phần | Port | Database / Công nghệ | Trạng thái |
| :--- | :---: | :--- | :---: |
| `customer-service` | 8081 | MySQL (`customer_db`) | [x] Hoàn thành |
| `delivery-service` | 8082 | SQL Server (`delivery_db`) | [x] Hoàn thành |
| `driver-service` | 8083 | MySQL (`driver_db`) | [x] Hoàn thành |
| `frontend` | 5173 | ReactJS + Vite + Axios | [x] Hoàn thành |
| `RabbitMQ` | 5672 / 15672 | Message Broker | [x] Hoàn thành |
| Bảo mật `.env` & `.gitignore` | - | Không đẩy thông tin nhạy cảm lên GitHub | [x] Hoàn thành |

## 2. Chức năng CRUD & RESTful API (Câu B)
- [x] **Customer Service (`/api/customers`)**: Danh sách, Chi tiết, Thêm, Sửa, Xóa, Tìm kiếm & Phân trang.
- [x] **Customer Address (`/api/customer-addresses`)**: Danh sách theo khách hàng, Chi tiết, Thêm, Sửa, Xóa, Đặt địa chỉ mặc định.
- [x] **Service Type (`/api/service-types`)**: Danh sách, Chi tiết, Thêm, Sửa, Xóa gói dịch vụ vận chuyển.
- [x] **Delivery (`/api/deliveries`)**: Danh sách, Chi tiết, Tra cứu mã vận đơn, Tạo đơn, Cập nhật trạng thái, Phân công tài xế, Tìm kiếm/Lọc/Phân trang.
- [x] **Driver (`/api/drivers`)**: Danh sách, Chi tiết, Thêm, Sửa, Xóa, Tìm kiếm/Phân trang, Xem thông báo phân công RabbitMQ.
- [x] **DTO, Validation & Exception Handling**: Jakarta Validation + `GlobalExceptionHandler` trả lỗi rõ ràng, không lộ thông tin nội bộ.
- [x] **Logging (SLF4J / Logback)**: Ghi log chi tiết ra file `logs/` phục vụ theo dõi và kiểm tra lỗi.

## 3. Giao tiếp giữa các Microservices (Câu C)
- [x] **Đồng bộ (RestClient)**: `delivery-service` gọi `customer-service` kiểm tra khách hàng và lấy địa chỉ nhận hàng; xử lý lỗi `404`, `502`, `503`.
- [x] **Bất đồng bộ (RabbitMQ)**: Gửi sự kiện tạo đơn/cập nhật trạng thái qua Exchange/Queue JSON (`DeliveryEventProducer` -> `DeliveryEventConsumer` lưu log lịch sử phía Customer Service) và gửi email thông báo (`EmailProducer` -> `EmailConsumer`).
- [x] **Chống xử lý trùng lặp Message (Idempotency)**: Kiểm tra trùng lặp `eventId` / trạng thái trước khi lưu log.
- [x] **Tác vụ định kỳ (`@Scheduled`)**: Tự động quét đơn hàng `PENDING` lâu chưa xử lý và gửi thông báo qua RabbitMQ.

## 4. Giao diện Web & Nghiệp vụ (Câu D & E)
- [x] **Mock Authentication (`authService.js`)**: Giả lập đăng nhập & chuyển đổi vai trò (`Admin`, `Customer`, `Driver`).
- [x] **Giao diện Client**: Trang chủ, Tạo đơn giao hàng (tự động tính cước), Tra cứu vận đơn, Sổ địa chỉ.
- [x] **Giao diện Admin**: Dashboard thống kê, Quản lý khách hàng, Quản lý gói dịch vụ, Điều phối đơn giao hàng.
- [x] **Quy trình nghiệp vụ End-to-End**: Tiếp nhận đơn -> Xác nhận / Đang lấy hàng -> Đang giao -> Hoàn thành / Hủy đơn (có ràng buộc không cho xóa/sửa đơn đã hoàn thành hoặc đã hủy).

## 5. Kiểm thử & Tài liệu (Câu F, G, H)
- [x] File Excel tự kiểm thử `NgoMinhKhoi_2124110139.xlsx` (3 sheets: `CRUD`, `Technical`, `Business`).
- [ ] Kiểm tra chéo với sinh viên trong nhóm (`HoTenKhongDau_MSSV_HoTenSinhVienKiemTra.xlsx`).
- [x] Cập nhật `README.md` và Postman Collection.
- [ ] Xây dựng Auth Service, Spring Security & JWT (Để dành cho Giai đoạn 2 / Lab tiếp theo).
