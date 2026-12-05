package com.ngominhkhoi.delivery_service.dto;

public record CustomerAddressResponse(
        Long id,
        Long customerId,
        String receiverName,
        String receiverPhone,
        String addressLine,
        String ward,
        String district,
        String city,
        Boolean isDefault
) {}
