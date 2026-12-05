package com.ngominhkhoi.delivery_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record DeliveryStatusRequest(
        @NotBlank(message = "Trạng thái không được để trống")
        @Pattern(
                regexp = "^(PENDING|PICKED_UP|IN_TRANSIT|DELIVERED|CANCELLED)$",
                message = "Trạng thái chỉ nhận: PENDING, PICKED_UP, IN_TRANSIT, DELIVERED, CANCELLED"
        )
        String status
) {}
