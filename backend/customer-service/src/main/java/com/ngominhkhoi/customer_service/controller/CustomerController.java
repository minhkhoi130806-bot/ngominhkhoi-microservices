package com.ngominhkhoi.customer_service.controller;

import com.ngominhkhoi.customer_service.dto.CustomerRequest;
import com.ngominhkhoi.customer_service.dto.CustomerResponse;
import com.ngominhkhoi.customer_service.entity.CustomerDeliveryLog;
import com.ngominhkhoi.customer_service.repository.CustomerDeliveryLogRepository;
import com.ngominhkhoi.customer_service.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;
    private final CustomerDeliveryLogRepository deliveryLogRepository;

    public CustomerController(
            CustomerService customerService,
            CustomerDeliveryLogRepository deliveryLogRepository) {
        this.customerService = customerService;
        this.deliveryLogRepository = deliveryLogRepository;
    }

    @GetMapping
    public ResponseEntity<List<CustomerResponse>> getAllCustomers() {
        return ResponseEntity.ok(customerService.getAll());
    }

    @GetMapping("/search")
    public ResponseEntity<Page<CustomerResponse>> searchCustomers(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(customerService.search(keyword, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerResponse> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getById(id));
    }

    @GetMapping("/{id}/delivery-logs")
    public ResponseEntity<List<CustomerDeliveryLog>> getCustomerDeliveryLogs(@PathVariable Long id) {
        return ResponseEntity.ok(deliveryLogRepository.findByCustomerIdOrderByProcessedAtDesc(id));
    }

    @PostMapping
    public ResponseEntity<CustomerResponse> createCustomer(@Valid @RequestBody CustomerRequest request) {
        CustomerResponse created = customerService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomerResponse> updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody CustomerRequest request) {
        return ResponseEntity.ok(customerService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
