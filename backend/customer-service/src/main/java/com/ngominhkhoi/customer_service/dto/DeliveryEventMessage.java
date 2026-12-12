package com.ngominhkhoi.customer_service.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DeliveryEventMessage(
        Long deliveryId,
        String trackingNumber,
        Long customerId,
        String status,
        BigDecimal totalFee,
        String eventType,
        LocalDateTime occurredAt
) {
}
