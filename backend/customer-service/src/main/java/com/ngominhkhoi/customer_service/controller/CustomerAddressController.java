package com.ngominhkhoi.customer_service.controller;

import com.ngominhkhoi.customer_service.dto.CustomerAddressRequest;
import com.ngominhkhoi.customer_service.dto.CustomerAddressResponse;
import com.ngominhkhoi.customer_service.service.CustomerAddressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer-addresses")
public class CustomerAddressController {

    private final CustomerAddressService addressService;

    public CustomerAddressController(CustomerAddressService addressService) {
        this.addressService = addressService;
    }

    @GetMapping
    public ResponseEntity<List<CustomerAddressResponse>> getAllAddresses() {
        return ResponseEntity.ok(addressService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerAddressResponse> getAddressById(@PathVariable Long id) {
        return ResponseEntity.ok(addressService.getById(id));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<CustomerAddressResponse>> getAddressesByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(addressService.getByCustomerId(customerId));
    }

    @PostMapping("/customer/{customerId}")
    public ResponseEntity<CustomerAddressResponse> createAddress(
            @PathVariable Long customerId,
            @Valid @RequestBody CustomerAddressRequest request) {
        CustomerAddressResponse created = addressService.create(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomerAddressResponse> updateAddress(
            @PathVariable Long id,
            @Valid @RequestBody CustomerAddressRequest request) {
        return ResponseEntity.ok(addressService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long id) {
        addressService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
