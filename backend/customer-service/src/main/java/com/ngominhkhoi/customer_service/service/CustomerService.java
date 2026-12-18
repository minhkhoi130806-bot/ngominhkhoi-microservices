package com.ngominhkhoi.customer_service.service;

import com.ngominhkhoi.customer_service.dto.CustomerAddressResponse;
import com.ngominhkhoi.customer_service.dto.CustomerRequest;
import com.ngominhkhoi.customer_service.dto.CustomerResponse;
import com.ngominhkhoi.customer_service.entity.Customer;
import com.ngominhkhoi.customer_service.entity.CustomerAddress;
import com.ngominhkhoi.customer_service.exception.ResourceNotFoundException;
import com.ngominhkhoi.customer_service.repository.CustomerRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository repository;

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    public static CustomerAddressResponse toAddressResponse(CustomerAddress address) {
        return new CustomerAddressResponse(
                address.getId(),
                address.getCustomerId(),
                address.getReceiverName(),
                address.getReceiverPhone(),
                address.getAddressLine(),
                address.getWard(),
                address.getDistrict(),
                address.getCity(),
                address.getIsDefault()
        );
    }

    public static CustomerResponse toResponse(Customer customer) {
        List<CustomerAddressResponse> addressResponses = customer.getAddresses() == null
                ? List.of()
                : customer.getAddresses().stream()
                        .map(CustomerService::toAddressResponse)
                        .toList();

        return new CustomerResponse(
                customer.getId(),
                customer.getFullName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getStatus(),
                customer.getCreatedAt(),
                addressResponses
        );
    }

    public List<CustomerResponse> getAll() {
        return repository.findAll().stream()
                .map(CustomerService::toResponse)
                .toList();
    }

    public Page<CustomerResponse> search(String keyword, int page, int size) {
        String normalized = keyword != null ? keyword.trim() : null;
        return repository.searchCustomers(
                        normalized,
                        PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by("id").descending()))
                .map(CustomerService::toResponse);
    }

    public CustomerResponse getById(Long id) {
        Customer customer = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
        return toResponse(customer);
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        if (repository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email đã được sử dụng: " + request.email());
        }
        if (repository.existsByPhone(request.phone())) {
            throw new IllegalArgumentException("Số điện thoại đã được sử dụng: " + request.phone());
        }

        Customer customer = new Customer();
        customer.setFullName(request.fullName().trim());
        customer.setEmail(request.email().trim());
        customer.setPhone(request.phone().trim());
        customer.setStatus(request.status() != null && !request.status().isBlank() ? request.status() : "ACTIVE");

        return toResponse(repository.save(customer));
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));

        if (!existing.getEmail().equals(request.email()) && repository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email đã được sử dụng: " + request.email());
        }
        if (!existing.getPhone().equals(request.phone()) && repository.existsByPhone(request.phone())) {
            throw new IllegalArgumentException("Số điện thoại đã được sử dụng: " + request.phone());
        }

        existing.setFullName(request.fullName().trim());
        existing.setEmail(request.email().trim());
        existing.setPhone(request.phone().trim());
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status());
        }

        return toResponse(repository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng: " + id);
        }
        repository.deleteById(id);
    }
}
