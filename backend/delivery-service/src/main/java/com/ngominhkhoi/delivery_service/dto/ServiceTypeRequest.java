package com.ngominhkhoi.delivery_service.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record ServiceTypeRequest(
        @NotBlank(message = "Tên loại dịch vụ không được để trống")
        @Size(max = 150, message = "Tên loại dịch vụ tối đa 150 ký tự")
        String name,

        @NotBlank(message = "Mã loại dịch vụ không được để trống")
        @Size(max = 50, message = "Mã loại dịch vụ tối đa 50 ký tự")
        @Pattern(regexp = "^[A-Z0-9_]+$", message = "Mã loại dịch vụ chỉ gồm chữ in hoa, số và dấu _")
        String code,

        @NotNull(message = "Cước phí cơ bản không được để trống")
        @PositiveOrZero(message = "Cước phí cơ bản phải lớn hơn hoặc bằng 0")
        BigDecimal basePrice,

        @PositiveOrZero(message = "Cước phí mỗi kg phải lớn hơn hoặc bằng 0")
        BigDecimal pricePerKg,

        @Positive(message = "Thời gian giao dự kiến phải lớn hơn 0")
        Integer estimatedHours,

        @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
        String description
) {}
