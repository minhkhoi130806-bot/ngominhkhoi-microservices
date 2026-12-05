-- Dữ liệu mẫu cho Customer Service (MySQL - customer_db)
SET NAMES utf8mb4;
USE customer_db;

INSERT INTO customers (full_name, email, phone, status, created_at)
VALUES
    ('Ngô Minh Khôi', 'minhkhoi@example.com', '0901234567', 'ACTIVE', NOW()),
    ('Trần Bảo Ngọc', 'baongoc@example.com', '0902345678', 'ACTIVE', NOW()),
    ('Lê Hoàng Nam', 'hoangnam@example.com', '0913456789', 'ACTIVE', NOW()),
    ('Phạm Thu Hà', 'thuha@example.com', '0934567890', 'ACTIVE', NOW()),
    ('Nguyễn Quốc Tuấn', 'quoctuan@example.com', '0975678901', 'ACTIVE', NOW()),
    ('Đặng Thùy Linh', 'thuylinh@example.com', '0986789012', 'INACTIVE', NOW())
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    status = VALUES(status);

-- Xóa các bản ghi địa chỉ bị lỗi font '?' trước đó (nếu có) rồi nạp lại chuẩn UTF-8
DELETE FROM customer_addresses
WHERE receiver_name LIKE '%?%' OR address_line LIKE '%?%' OR city LIKE '%?%';

INSERT INTO customer_addresses (customer_id, receiver_name, receiver_phone, address_line, ward, district, city, is_default)
SELECT c.id, 'Ngô Minh Khôi', '0901234567', '227 Nguyễn Văn Cừ', 'Phường 4', 'Quận 5', 'TP. Hồ Chí Minh', TRUE
FROM customers c WHERE c.email = 'minhkhoi@example.com'
AND NOT EXISTS (SELECT 1 FROM customer_addresses ca WHERE ca.customer_id = c.id AND ca.address_line = '227 Nguyễn Văn Cừ');

INSERT INTO customer_addresses (customer_id, receiver_name, receiver_phone, address_line, ward, district, city, is_default)
SELECT c.id, 'Văn phòng Công ty Khôi', '0901999888', '72 Lê Thánh Tôn', 'Phường Bến Nghé', 'Quận 1', 'TP. Hồ Chí Minh', FALSE
FROM customers c WHERE c.email = 'minhkhoi@example.com'
AND NOT EXISTS (SELECT 1 FROM customer_addresses ca WHERE ca.customer_id = c.id AND ca.address_line = '72 Lê Thánh Tôn');

INSERT INTO customer_addresses (customer_id, receiver_name, receiver_phone, address_line, ward, district, city, is_default)
SELECT c.id, 'Trần Bảo Ngọc', '0902345678', '145 Cách Mạng Tháng 8', 'Phường 5', 'Quận 3', 'TP. Hồ Chí Minh', TRUE
FROM customers c WHERE c.email = 'baongoc@example.com'
AND NOT EXISTS (SELECT 1 FROM customer_addresses ca WHERE ca.customer_id = c.id AND ca.address_line = '145 Cách Mạng Tháng 8');

INSERT INTO customer_addresses (customer_id, receiver_name, receiver_phone, address_line, ward, district, city, is_default)
SELECT c.id, 'Lê Hoàng Nam', '0913456789', '88 Phan Xích Long', 'Phường 2', 'Quận Phú Nhuận', 'TP. Hồ Chí Minh', TRUE
FROM customers c WHERE c.email = 'hoangnam@example.com'
AND NOT EXISTS (SELECT 1 FROM customer_addresses ca WHERE ca.customer_id = c.id AND ca.address_line = '88 Phan Xích Long');

INSERT INTO customer_addresses (customer_id, receiver_name, receiver_phone, address_line, ward, district, city, is_default)
SELECT c.id, 'Phạm Thu Hà', '0934567890', '19 Nguyễn Chí Thanh', 'Phường Láng Hạ', 'Quận Đống Đa', 'Hà Nội', TRUE
FROM customers c WHERE c.email = 'thuha@example.com'
AND NOT EXISTS (SELECT 1 FROM customer_addresses ca WHERE ca.customer_id = c.id AND ca.address_line = '19 Nguyễn Chí Thanh');

INSERT INTO customer_addresses (customer_id, receiver_name, receiver_phone, address_line, ward, district, city, is_default)
SELECT c.id, 'Nguyễn Quốc Tuấn', '0975678901', '56 Bạch Đằng', 'Phường Hải Châu 1', 'Quận Hải Châu', 'Đà Nẵng', TRUE
FROM customers c WHERE c.email = 'quoctuan@example.com'
AND NOT EXISTS (SELECT 1 FROM customer_addresses ca WHERE ca.customer_id = c.id AND ca.address_line = '56 Bạch Đằng');
