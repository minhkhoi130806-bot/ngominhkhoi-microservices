-- Dữ liệu mẫu cho Delivery Service (Microsoft SQL Server - delivery_db)
USE delivery_db;
GO

-- Đảm bảo các cột tiếng Việt dùng kiểu NVARCHAR để lưu đầy đủ Unicode
ALTER TABLE service_types ALTER COLUMN name NVARCHAR(255) NOT NULL;
ALTER TABLE service_types ALTER COLUMN description NVARCHAR(500) NULL;

IF OBJECT_ID('dbo.deliveries', 'U') IS NOT NULL
BEGIN
    ALTER TABLE deliveries ALTER COLUMN sender_name NVARCHAR(255) NOT NULL;
    ALTER TABLE deliveries ALTER COLUMN sender_address NVARCHAR(255) NOT NULL;
    ALTER TABLE deliveries ALTER COLUMN receiver_name NVARCHAR(255) NOT NULL;
    ALTER TABLE deliveries ALTER COLUMN receiver_address NVARCHAR(255) NOT NULL;
    ALTER TABLE deliveries ALTER COLUMN note NVARCHAR(255) NULL;
END
GO

-- Cập nhật hoặc thêm mới 6 gói dịch vụ mẫu
MERGE service_types AS target
USING (VALUES
    (N'Giao hàng nhanh 24h', 'EXPRESS', 25000.00, 5000.00, 24, N'Giao hàng nội thành và liên quận trong vòng 24 giờ'),
    (N'Giao hàng tiêu chuẩn', 'STANDARD', 18000.00, 3500.00, 48, N'Gói cước phổ thông tiết kiệm cho đơn hàng thông thường'),
    (N'Hỏa tốc nội thành 2h', 'INSTANT', 45000.00, 8000.00, 2, N'Giao hỏa tốc trực tiếp trong nội thành chỉ trong 2 giờ'),
    (N'Giao tiết kiệm liên tỉnh', 'ECONOMY', 15000.00, 2500.00, 96, N'Vận chuyển liên tỉnh chi phí thấp cho bưu kiện không gấp'),
    (N'Hàng nặng và cồng kềnh', 'HEAVY', 60000.00, 4000.00, 72, N'Chuyên chở kiện hàng khối lượng lớn, hàng gia dụng và thiết bị'),
    (N'Giao trong ngày', 'SAME_DAY', 32000.00, 6000.00, 8, N'Lấy hàng buổi sáng và giao tận tay trong ngày')
) AS source (name, code, base_price, price_per_kg, estimated_hours, description)
ON target.code = source.code
WHEN MATCHED THEN
    UPDATE SET
        name = source.name,
        base_price = source.base_price,
        price_per_kg = source.price_per_kg,
        estimated_hours = source.estimated_hours,
        description = source.description
WHEN NOT MATCHED THEN
    INSERT (name, code, base_price, price_per_kg, estimated_hours, description)
    VALUES (source.name, source.code, source.base_price, source.price_per_kg, source.estimated_hours, source.description);
GO
