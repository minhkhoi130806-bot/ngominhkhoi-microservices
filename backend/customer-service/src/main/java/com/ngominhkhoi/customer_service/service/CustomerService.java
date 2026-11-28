package com.ngominhkhoi.customer_service.service;

import com.ngominhkhoi.customer_service.entity.Customer;
import com.ngominhkhoi.customer_service.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CustomerService {

    private final CustomerRepository repository;

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    public List<Customer> getAll() {
        return repository.findAll();
    }

    public Optional<Customer> getById(Long id) {
        return repository.findById(id);
    }

    public Customer create(Customer customer) {
        if (repository.existsByEmail(customer.getEmail())) {
            throw new IllegalArgumentException("Email đã được sử dụng: " + customer.getEmail());
        }
        if (repository.existsByPhone(customer.getPhone())) {
            throw new IllegalArgumentException("Số điện thoại đã được sử dụng: " + customer.getPhone());
        }
        return repository.save(customer);
    }

    public Customer update(Long id, Customer customerDetails) {
        Customer existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với ID: " + id));

        // Check if updating to an email that belongs to another customer
        if (!existing.getEmail().equals(customerDetails.getEmail()) &&
                repository.existsByEmail(customerDetails.getEmail())) {
            throw new IllegalArgumentException("Email đã được sử dụng: " + customerDetails.getEmail());
        }

        // Check if updating to a phone that belongs to another customer
        if (!existing.getPhone().equals(customerDetails.getPhone()) &&
                repository.existsByPhone(customerDetails.getPhone())) {
            throw new IllegalArgumentException("Số điện thoại đã được sử dụng: " + customerDetails.getPhone());
        }

        existing.setFullName(customerDetails.getFullName());
        existing.setEmail(customerDetails.getEmail());
        existing.setPhone(customerDetails.getPhone());
        if (customerDetails.getStatus() != null) {
            existing.setStatus(customerDetails.getStatus());
        }

        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Không tìm thấy khách hàng với ID: " + id);
        }
        repository.deleteById(id);
    }
}
