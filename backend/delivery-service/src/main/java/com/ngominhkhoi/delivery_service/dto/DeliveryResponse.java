package com.ngominhkhoi.delivery_service.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DeliveryResponse(
        Long id,
        String trackingNumber,
        Long customerId,
        String customerName,
        String customerPhone,
        Long serviceTypeId,
        String serviceTypeName,
        String serviceTypeCode,
        String senderName,
        String senderPhone,
        String senderAddress,
        String receiverName,
        String receiverPhone,
        String receiverAddress,
        Double weightKg,
        BigDecimal totalFee,
        String status,
        String note,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long driverId,
        String driverName
) {}
