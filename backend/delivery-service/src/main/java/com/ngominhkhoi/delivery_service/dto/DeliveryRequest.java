package com.ngominhkhoi.delivery_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record DeliveryRequest(
        @NotNull(message = "Mã khách hàng không được để trống")
        @Positive(message = "Mã khách hàng phải lớn hơn 0")
        Long customerId,

        @NotNull(message = "Loại dịch vụ vận chuyển không được để trống")
        @Positive(message = "Mã loại dịch vụ phải lớn hơn 0")
        Long serviceTypeId,

        Long addressId,

        @Size(max = 120, message = "Tên người gửi tối đa 120 ký tự")
        String senderName,

        @Size(max = 20, message = "Số điện thoại người gửi tối đa 20 ký tự")
        String senderPhone,

        @NotBlank(message = "Địa chỉ người gửi không được để trống")
        @Size(max = 255, message = "Địa chỉ người gửi tối đa 255 ký tự")
        String senderAddress,

        @Size(max = 120, message = "Tên người nhận tối đa 120 ký tự")
        String receiverName,

        @Size(max = 20, message = "Số điện thoại người nhận tối đa 20 ký tự")
        String receiverPhone,

        @Size(max = 255, message = "Địa chỉ người nhận tối đa 255 ký tự")
        String receiverAddress,

        @NotNull(message = "Khối lượng không được để trống")
        @DecimalMin(value = "0.01", message = "Khối lượng phải lớn hơn 0")
        Double weightKg,

        @Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
        String note
) {}
