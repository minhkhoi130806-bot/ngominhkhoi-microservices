package com.ngominhkhoi.driver_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DriverRequest(
        @NotBlank(message = "Họ tên tài xế không được để trống")
        @Size(max = 150, message = "Họ tên tối đa 150 ký tự")
        String fullName,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại không hợp lệ")
        String phone,

        @NotBlank(message = "Biển số xe không được để trống")
        @Size(max = 30, message = "Biển số xe tối đa 30 ký tự")
        String vehiclePlate,

        @NotBlank(message = "Loại xe không được để trống")
        @Size(max = 50, message = "Loại xe tối đa 50 ký tự")
        String vehicleType,

        String status
) {}
