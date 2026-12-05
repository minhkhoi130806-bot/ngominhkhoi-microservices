package com.ngominhkhoi.delivery_service.controller;

import com.ngominhkhoi.delivery_service.dto.ServiceTypeRequest;
import com.ngominhkhoi.delivery_service.dto.ServiceTypeResponse;
import com.ngominhkhoi.delivery_service.service.ServiceTypeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-types")
public class ServiceTypeController {

    private final ServiceTypeService serviceTypeService;

    public ServiceTypeController(ServiceTypeService serviceTypeService) {
        this.serviceTypeService = serviceTypeService;
    }

    @GetMapping
    public ResponseEntity<List<ServiceTypeResponse>> getAllServiceTypes() {
        return ResponseEntity.ok(serviceTypeService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceTypeResponse> getServiceTypeById(@PathVariable Long id) {
        return ResponseEntity.ok(serviceTypeService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ServiceTypeResponse> createServiceType(@Valid @RequestBody ServiceTypeRequest request) {
        ServiceTypeResponse created = serviceTypeService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceTypeResponse> updateServiceType(
            @PathVariable Long id,
            @Valid @RequestBody ServiceTypeRequest request) {
        return ResponseEntity.ok(serviceTypeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteServiceType(@PathVariable Long id) {
        serviceTypeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
