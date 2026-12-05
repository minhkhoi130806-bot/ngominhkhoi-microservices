package com.ngominhkhoi.delivery_service.dto;

import java.util.List;

public record CustomerResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String status,
        List<CustomerAddressResponse> addresses
) {}
