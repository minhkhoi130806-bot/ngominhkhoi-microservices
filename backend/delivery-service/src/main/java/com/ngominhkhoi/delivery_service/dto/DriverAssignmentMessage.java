package com.ngominhkhoi.delivery_service.dto;

import java.time.LocalDateTime;

public record DriverAssignmentMessage(
        Long deliveryId,
        String trackingNumber,
        Long driverId,
        String driverName,
        String senderAddress,
        String receiverName,
        String receiverAddress,
        LocalDateTime assignedAt
) {}
