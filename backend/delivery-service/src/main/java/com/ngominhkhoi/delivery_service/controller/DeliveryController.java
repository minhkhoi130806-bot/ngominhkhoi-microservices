package com.ngominhkhoi.delivery_service.controller;

import com.ngominhkhoi.delivery_service.dto.AssignDriverRequest;
import com.ngominhkhoi.delivery_service.dto.CustomerResponse;
import com.ngominhkhoi.delivery_service.dto.DeliveryRequest;
import com.ngominhkhoi.delivery_service.dto.DeliveryResponse;
import com.ngominhkhoi.delivery_service.dto.DeliveryStatusRequest;
import com.ngominhkhoi.delivery_service.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @GetMapping
    public ResponseEntity<List<DeliveryResponse>> getAllDeliveries(
            @RequestParam(required = false) String status) {
        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(deliveryService.getByStatus(status));
        }
        return ResponseEntity.ok(deliveryService.getAll());
    }

    @GetMapping("/search")
    public ResponseEntity<Page<DeliveryResponse>> searchDeliveries(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(deliveryService.search(keyword, status, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DeliveryResponse> getDeliveryById(@PathVariable Long id) {
        return ResponseEntity.ok(deliveryService.getById(id));
    }

    @GetMapping("/tracking/{trackingNumber}")
    public ResponseEntity<DeliveryResponse> getDeliveryByTrackingNumber(@PathVariable String trackingNumber) {
        return ResponseEntity.ok(deliveryService.getByTrackingNumber(trackingNumber));
    }

    @GetMapping("/customer-info/{customerId}")
    public ResponseEntity<CustomerResponse> getCustomerInfo(@PathVariable Long customerId) {
        return ResponseEntity.ok(deliveryService.getCustomer(customerId));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<DeliveryResponse>> getDeliveriesByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(deliveryService.getByCustomerId(customerId));
    }

    @PostMapping
    public ResponseEntity<DeliveryResponse> createDelivery(@Valid @RequestBody DeliveryRequest request) {
        DeliveryResponse created = deliveryService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DeliveryResponse> updateDelivery(
            @PathVariable Long id,
            @Valid @RequestBody DeliveryRequest request) {
        return ResponseEntity.ok(deliveryService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<DeliveryResponse> updateDeliveryStatus(
            @PathVariable Long id,
            @Valid @RequestBody DeliveryStatusRequest request) {
        return ResponseEntity.ok(deliveryService.updateStatus(id, request.status()));
    }

    @PatchMapping("/{id}/assign-driver")
    public ResponseEntity<DeliveryResponse> assignDriver(
            @PathVariable Long id,
            @Valid @RequestBody AssignDriverRequest request) {
        return ResponseEntity.ok(deliveryService.assignDriver(id, request.driverId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDelivery(@PathVariable Long id) {
        deliveryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
