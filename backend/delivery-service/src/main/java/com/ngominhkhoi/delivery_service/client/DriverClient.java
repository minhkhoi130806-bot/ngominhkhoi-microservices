package com.ngominhkhoi.delivery_service.client;

import com.ngominhkhoi.delivery_service.dto.DriverResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * GIAO TIẾP ĐỒNG BỘ (Synchronous - RestClient):
 * Gọi trực tiếp REST API sang Driver Service (cổng 8083) để kiểm tra thông tin & trạng thái tài xế.
 */
@Component
public class DriverClient {

    private static final Logger log = LoggerFactory.getLogger(DriverClient.class);
    private final RestClient restClient;

    public DriverClient(
            RestClient.Builder builder,
            @Value("${services.driver.url}") String url
    ) {
        this.restClient = builder
                .baseUrl(url)
                .build();
    }

    public DriverResponse getById(Long id) {
        log.info("[RestClient - Đồng bộ] Gọi GET /api/drivers/{} sang driver-service", id);
        return restClient.get()
                .uri("/api/drivers/{id}", id)
                .retrieve()
                .body(DriverResponse.class);
    }
}
