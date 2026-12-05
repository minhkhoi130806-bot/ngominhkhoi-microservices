package com.ngominhkhoi.delivery_service.client;

import com.ngominhkhoi.delivery_service.dto.CustomerAddressResponse;
import com.ngominhkhoi.delivery_service.dto.CustomerResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class CustomerClient {

    private final RestClient restClient;

    public CustomerClient(
            RestClient.Builder builder,
            @Value("${services.customer.url}") String url
    ) {
        this.restClient = builder
                .baseUrl(url)
                .build();
    }

    public CustomerResponse getById(Long id) {
        return restClient.get()
                .uri("/api/customers/{id}", id)
                .retrieve()
                .body(CustomerResponse.class);
    }

    public CustomerAddressResponse getAddressById(Long addressId) {
        return restClient.get()
                .uri("/api/customer-addresses/{id}", addressId)
                .retrieve()
                .body(CustomerAddressResponse.class);
    }
}
