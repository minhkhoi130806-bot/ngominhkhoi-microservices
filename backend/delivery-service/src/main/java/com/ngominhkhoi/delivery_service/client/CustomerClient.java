package com.ngominhkhoi.delivery_service.client;

import com.ngominhkhoi.delivery_service.dto.CustomerAddressResponse;
import com.ngominhkhoi.delivery_service.dto.CustomerResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * GIAO TIẾP ĐỒNG BỘ (Synchronous - RestClient):
 * Gọi trực tiếp REST API sang Customer Service (cổng 8081) và chờ kết quả trả về.
 */
@Component
public class CustomerClient {

    private static final Logger log = LoggerFactory.getLogger(CustomerClient.class);
    private final RestClient restClient;

    public CustomerClient(
            RestClient.Builder builder,
            @Value("${services.customer.url}") String url
    ) {
        this.restClient = builder
                .baseUrl(url)
                .build();
    }

    // Gọi đồng bộ sang Customer Service để kiểm tra và lấy thông tin khách hàng
    public CustomerResponse getById(Long id) {
        log.info("[RestClient - Đồng bộ] Gọi GET /api/customers/{} sang customer-service", id);
        return restClient.get()
                .uri("/api/customers/{id}", id)
                .retrieve()
                .body(CustomerResponse.class);
    }

    // Gọi đồng bộ sang Customer Service để lấy chi tiết địa chỉ nhận hàng
    public CustomerAddressResponse getAddressById(Long addressId) {
        log.info("[RestClient - Đồng bộ] Gọi GET /api/customer-addresses/{} sang customer-service", addressId);
        return restClient.get()
                .uri("/api/customer-addresses/{id}", addressId)
                .retrieve()
                .body(CustomerAddressResponse.class);
    }
}
