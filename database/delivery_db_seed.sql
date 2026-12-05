-- Dữ liệu mẫu cho Delivery Service (Microsoft SQL Server - delivery_db)
USE delivery_db;
GO

IF NOT EXISTS (SELECT 1 FROM service_types WHERE code = 'EXPRESS')
    INSERT INTO service_types (name, code, base_price, price_per_kg, estimated_hours, description)
    VALUES (N'Giao hàng nhanh 24h', 'EXPRESS', 25000.00, 5000.00, 24, N'Giao hàng nội thành và liên quận trong vòng 24 giờ');

IF NOT EXISTS (SELECT 1 FROM service_types WHERE code = 'STANDARD')
    INSERT INTO service_types (name, code, base_price, price_per_kg, estimated_hours, description)
    VALUES (N'Giao hàng tiêu chuẩn', 'STANDARD', 18000.00, 3500.00, 48, N'Gói cước phổ thông tiết kiệm cho đơn hàng thông thường');

IF NOT EXISTS (SELECT 1 FROM service_types WHERE code = 'INSTANT')
    INSERT INTO service_types (name, code, base_price, price_per_kg, estimated_hours, description)
    VALUES (N'Hỏa tốc nội thành 2h', 'INSTANT', 45000.00, 8000.00, 2, N'Giao hỏa tốc trực tiếp trong nội thành chỉ trong 2 giờ');

IF NOT EXISTS (SELECT 1 FROM service_types WHERE code = 'ECONOMY')
    INSERT INTO service_types (name, code, base_price, price_per_kg, estimated_hours, description)
    VALUES (N'Giao tiết kiệm liên tỉnh', 'ECONOMY', 15000.00, 2500.00, 96, N'Vận chuyển liên tỉnh chi phí thấp cho bưu kiện không gấp');

IF NOT EXISTS (SELECT 1 FROM service_types WHERE code = 'HEAVY')
    INSERT INTO service_types (name, code, base_price, price_per_kg, estimated_hours, description)
    VALUES (N'Hàng nặng và cồng kềnh', 'HEAVY', 60000.00, 4000.00, 72, N'Chuyên chở kiện hàng khối lượng lớn, hàng gia dụng và thiết bị');

IF NOT EXISTS (SELECT 1 FROM service_types WHERE code = 'SAME_DAY')
    INSERT INTO service_types (name, code, base_price, price_per_kg, estimated_hours, description)
    VALUES (N'Giao trong ngày', 'SAME_DAY', 32000.00, 6000.00, 8, N'Lấy hàng buổi sáng và giao tận tay trong ngày');
GO
