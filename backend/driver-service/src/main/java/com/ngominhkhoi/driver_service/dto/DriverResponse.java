package com.ngominhkhoi.driver_service.dto;

import java.time.LocalDateTime;

public record DriverResponse(
        Long id,
        String fullName,
        String phone,
        String vehiclePlate,
        String vehicleType,
        String status,
        LocalDateTime createdAt
) {}
