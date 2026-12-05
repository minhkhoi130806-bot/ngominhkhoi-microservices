package com.ngominhkhoi.customer_service.dto;

import java.time.LocalDateTime;
import java.util.List;

public record CustomerResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String status,
        LocalDateTime createdAt,
        List<CustomerAddressResponse> addresses
) {}
