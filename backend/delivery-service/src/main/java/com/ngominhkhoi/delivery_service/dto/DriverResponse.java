package com.ngominhkhoi.delivery_service.dto;

public record DriverResponse(
        Long id,
        String fullName,
        String phone,
        String vehiclePlate,
        String vehicleType,
        String status
) {}
