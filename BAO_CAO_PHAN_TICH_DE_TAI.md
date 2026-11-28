# BÁO CÁO PHÂN TÍCH ĐỀ TÀI - LAB 02
**Môn học:** Lập trình Web 3 – Spring Boot & Microservices  
**Họ và tên:** Ngô Minh Khôi  
**Tên đề tài:** Quản lý vận chuyển / giao hàng (Delivery Management System)

---

## A./ Xác định các chức năng của hệ thống

> **Lưu ý:** Admin và Client là hai nhóm giao diện/chức năng người dùng, không phải Microservices.

### 1. Admin – Trang quản trị (Dành cho nhân viên quản trị và điều phối)
*(Tối thiểu 05 nhóm chức năng)*

| STT | Nhóm chức năng | Chức năng dự kiến |
|---|---|---|
| 1 | **Quản lý dịch vụ giao hàng** | Quản lý danh mục gói cước, bảng giá cơ bản, phụ phí theo trọng lượng/khoảng cách, thời gian dự kiến giao hàng. |
| 2 | **Quản lý khách hàng** | Xem danh sách khách hàng, lịch sử gửi hàng, khóa/mở khóa tài khoản khách hàng, quản lý danh sách địa chỉ. |
| 3 | **Điều phối và phân công giao hàng** | Tiếp nhận đơn mới, phân bổ tài xế giao nhận, thay đổi trạng thái đơn, theo dõi hành trình giao nhận theo thời gian thực. |
| 4 | **Quản lý tài xế / bưu tá** | Quản lý thông tin tài xế, phương tiện, bằng lái, trạng thái hoạt động (online/offline), đánh giá và hiệu suất giao hàng. |
| 5 | **Quản lý thanh toán & đối soát** | Theo dõi tiền thu hộ (COD), phí giao hàng, trạng thái thanh toán, đối soát công nợ với khách hàng và tài xế. |
| 6 | **Báo cáo & thống kê** | Thống kê số lượng đơn giao thành công/thất bại, tỷ lệ giao đúng hạn, báo cáo doanh thu theo mốc thời gian. |

---

### 2. Client – Trang khách hàng (Dành cho người gửi và người nhận)
*(Tối thiểu 03 nhóm chức năng)*

| STT | Nhóm chức năng | Chức năng dự kiến |
|---|---|---|
| 1 | **Tài khoản & Sổ địa chỉ** | Đăng ký, đăng nhập, cập nhật thông tin cá nhân; lưu và quản lý danh bạ địa chỉ lấy/giao hàng thường dùng. |
| 2 | **Tạo đơn và tính cước giao hàng** | Nhập thông tin người gửi, người nhận, thông số gói hàng (kích thước, khối lượng); chọn gói dịch vụ; ước tính chi phí trước khi tạo đơn. |
| 3 | **Tra cứu và theo dõi vận đơn** | Tra cứu hành trình đơn hàng bằng mã vận đơn (Tracking Number); xem trạng thái đơn theo thời gian thực (đã lấy hàng, đang giao, đã giao thành công). |
| 4 | **Lịch sử đơn hàng và khiếu nại** | Xem danh sách các đơn đã tạo, chi tiết cước phí; gửi yêu cầu hủy đơn hoặc khiếu nại khi hàng có sự cố. |

---

## B./ Xác định các quy trình nghiệp vụ

*(Tối thiểu 02 quy trình nghiệp vụ có sự giao tiếp giữa các Microservices)*

| STT | Quy trình nghiệp vụ | Đối tượng thực hiện | Service liên quan | Mô tả tóm tắt |
|---|---|---|---|---|
| 1 | **Tạo đơn giao hàng mới** | Client (Khách hàng) | `Customer Service`, `Delivery Service`, `Payment Service` | Khách hàng đăng nhập, chọn địa chỉ từ sổ địa chỉ (`Customer Service`). Hệ thống tính toán cước phí và tạo đơn (`Delivery Service`). Nếu thanh toán online, chuyển tiếp sang `Payment Service`. |
| 2 | **Điều phối và phân công tài xế** | Admin / Hệ thống | `Delivery Service`, `Driver Service`, `Assignment Service` | Khi có đơn hàng mới ở trạng thái chờ tiếp nhận, hệ thống kiểm tra danh sách tài xế rảnh trong khu vực (`Driver Service`) và gán đơn giao cho tài xế (`Assignment Service`), sau đó cập nhật trạng thái đơn (`Delivery Service`). |
| 3 | **Cập nhật tiến trình & Giao hàng thành công** | Driver (Tài xế) | `Delivery Service`, `Driver Service`, `Payment Service` | Tài xế bấm nhận hàng, đang giao và xác nhận đã giao thành công kèm chữ ký/hình ảnh. `Delivery Service` cập nhật trạng thái; nếu có thu hộ COD, `Payment Service` ghi nhận dòng tiền. |
| 4 | **Hủy đơn giao hàng** | Client / Admin | `Delivery Service`, `Assignment Service`, `Payment Service` | Khách yêu cầu hủy khi đơn chưa được lấy. `Delivery Service` xác minh trạng thái, thông báo hủy phân công sang `Assignment Service`, hoàn phí giao nếu đã thanh toán qua `Payment Service`. |

---

## C./ Xác định các Business Microservices sẽ xây dựng

*(Tối thiểu 03 Business Microservices - Khuyến khích từ 4–6 Service)*

| STT | Tên Service | Port | Chức năng phụ trách | Service cần giao tiếp |
|---|---|---|---|---|
| 1 | **Customer Service** | `8081` | Quản lý thông tin khách hàng, tài khoản, sổ địa chỉ người gửi/người nhận. | `Delivery Service` |
| 2 | **Delivery Service** | `8082` | Quản lý bảng giá, loại dịch vụ vận chuyển, tạo và quản lý toàn bộ vòng đời vận đơn. | `Customer Service`, `Assignment Service`, `Payment Service` |
| 3 | **Driver Service** | `8083` | Quản lý hồ sơ tài xế, phương tiện giao nhận, trạng thái sẵn sàng làm việc và vị trí hiện tại. | `Assignment Service` |
| 4 | **Assignment Service** | `8084` | Xử lý thuật toán điều phối, nhận đơn và gán đơn hàng cho tài xế phù hợp. | `Delivery Service`, `Driver Service` |
| 5 | **Payment Service** | `8085` | Xử lý thanh toán cước vận chuyển, quản lý tiền thu hộ COD, lịch sử thanh toán và đối soát. | `Delivery Service` |
| 6 | **Employee Service** | `8086` | Quản lý thông tin nhân viên điều hành, quản trị viên, phân quyền hạn truy cập hệ thống. | Độc lập (hoặc xác thực) |

---

## D./ Hai Microservices ưu tiên triển khai trong Lab 02

1. **Customer Service (Port 8081)**
   - Database: `customer_db`
   - Bảng:
     - `customers`: Quản lý khách hàng (họ tên, email, SĐT, trạng thái, ngày tạo)
     - `customer_addresses`: Sổ địa chỉ (tên người nhận, SĐT, địa chỉ, phường/xã, quận/huyện, tỉnh/thành phố, mặc định)
   - REST API Endpoints:
     - `GET /api/customers` - Lấy danh sách khách hàng
     - `GET /api/customers/{id}` - Lấy chi tiết khách hàng
     - `POST /api/customers` - Thêm mới khách hàng
     - `PUT /api/customers/{id}` - Cập nhật thông tin khách hàng
     - `DELETE /api/customers/{id}` - Xóa khách hàng
     - `GET /api/customer-addresses` - Lấy tất cả địa chỉ
     - `GET /api/customer-addresses/{id}` - Lấy địa chỉ theo ID
     - `GET /api/customer-addresses/customer/{customerId}` - Lấy sổ địa chỉ của khách hàng
     - `POST /api/customer-addresses/customer/{customerId}` - Thêm địa chỉ mới cho khách hàng
     - `PUT /api/customer-addresses/{id}` - Cập nhật địa chỉ
     - `DELETE /api/customer-addresses/{id}` - Xóa địa chỉ

2. **Delivery Service (Port 8082)**
   - Database: `delivery_db` (Microsoft SQL Server)
   - Bảng:
     - `service_types`: Loại dịch vụ chuyển phát (tên, mã, cước phí cơ bản, giá mỗi kg, số giờ giao dự kiến)
     - `deliveries`: Đơn giao hàng (mã vận đơn, mã khách hàng, loại dịch vụ, thông tin người gửi, thông tin người nhận, trọng lượng, cước phí, trạng thái)
   - REST API Endpoints:
     - `GET /api/service-types` - Lấy danh sách gói cước dịch vụ
     - `GET /api/service-types/{id}` - Lấy chi tiết gói cước
     - `POST /api/service-types` - Tạo mới gói cước
     - `PUT /api/service-types/{id}` - Cập nhật gói cước
     - `DELETE /api/service-types/{id}` - Xóa gói cước
     - `GET /api/deliveries` - Lấy danh sách đơn hàng (hỗ trợ lọc `?status=...`)
     - `GET /api/deliveries/{id}` - Lấy thông tin đơn hàng theo ID
     - `GET /api/deliveries/tracking/{trackingNumber}` - Tra cứu đơn hàng theo mã vận đơn
     - `GET /api/deliveries/customer/{customerId}` - Lấy lịch sử đơn hàng của khách hàng
     - `POST /api/deliveries` - Tạo mới đơn giao hàng (tự động tính cước & sinh mã tracking)
     - `PUT /api/deliveries/{id}` - Cập nhật thông tin đơn hàng
     - `PATCH /api/deliveries/{id}/status` - Cập nhật trạng thái đơn hàng (PENDING, PICKED_UP, IN_TRANSIT, DELIVERED, CANCELLED)
     - `DELETE /api/deliveries/{id}` - Xóa đơn hàng
