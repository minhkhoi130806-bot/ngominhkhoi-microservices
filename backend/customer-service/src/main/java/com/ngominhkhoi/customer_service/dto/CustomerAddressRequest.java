package com.ngominhkhoi.customer_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CustomerAddressRequest(
        @NotBlank(message = "Tên người nhận không được để trống")
        @Size(max = 120, message = "Tên người nhận tối đa 120 ký tự")
        String receiverName,

        @NotBlank(message = "Số điện thoại người nhận không được để trống")
        @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại phải bắt đầu bằng 0 và gồm 10-11 chữ số")
        String receiverPhone,

        @NotBlank(message = "Địa chỉ chi tiết không được để trống")
        @Size(max = 255, message = "Địa chỉ chi tiết tối đa 255 ký tự")
        String addressLine,

        @Size(max = 100, message = "Phường/xã tối đa 100 ký tự")
        String ward,

        @Size(max = 100, message = "Quận/huyện tối đa 100 ký tự")
        String district,

        @Size(max = 100, message = "Tỉnh/thành phố tối đa 100 ký tự")
        String city,

        Boolean isDefault
) {}
