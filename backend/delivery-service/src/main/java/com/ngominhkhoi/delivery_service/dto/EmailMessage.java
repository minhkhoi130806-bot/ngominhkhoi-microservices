package com.ngominhkhoi.delivery_service.dto;

public record EmailMessage(
        String to,
        String subject,
        String body
) {
}
