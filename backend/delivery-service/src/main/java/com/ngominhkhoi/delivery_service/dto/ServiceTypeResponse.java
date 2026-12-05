package com.ngominhkhoi.delivery_service.dto;

import java.math.BigDecimal;

public record ServiceTypeResponse(
        Long id,
        String name,
        String code,
        BigDecimal basePrice,
        BigDecimal pricePerKg,
        Integer estimatedHours,
        String description
) {}
