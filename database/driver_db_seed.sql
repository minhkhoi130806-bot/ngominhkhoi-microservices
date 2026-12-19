-- Dữ liệu mẫu cho Driver Service (MySQL - driver_db)
SET NAMES utf8mb4;
USE driver_db;

INSERT INTO drivers (full_name, phone, vehicle_plate, vehicle_type, status, created_at)
VALUES
    ('Nguyễn Văn Tài', '0911222333', '59C1-12345', 'Xe máy', 'AVAILABLE', NOW()),
    ('Trần Minh Hùng', '0922333444', '59D2-67890', 'Xe máy', 'AVAILABLE', NOW()),
    ('Lê Quốc Bảo', '0933444555', '51C-88899', 'Xe tải nhỏ', 'AVAILABLE', NOW()),
    ('Phạm Anh Khoa', '0944555666', '59A3-45678', 'Xe máy', 'BUSY', NOW()),
    ('Hoàng Đức Mạnh', '0955666777', '51D-24680', 'Xe tải nhỏ', 'INACTIVE', NOW())
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    status = VALUES(status);
