package com.ngominhkhoi.customer_service.service;

import com.ngominhkhoi.customer_service.entity.Customer;
import com.ngominhkhoi.customer_service.entity.CustomerAddress;
import com.ngominhkhoi.customer_service.repository.CustomerAddressRepository;
import com.ngominhkhoi.customer_service.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CustomerAddressService {

    private final CustomerAddressRepository addressRepository;
    private final CustomerRepository customerRepository;

    public CustomerAddressService(CustomerAddressRepository addressRepository, CustomerRepository customerRepository) {
        this.addressRepository = addressRepository;
        this.customerRepository = customerRepository;
    }

    public List<CustomerAddress> getAll() {
        return addressRepository.findAll();
    }

    public Optional<CustomerAddress> getById(Long id) {
        return addressRepository.findById(id);
    }

    public List<CustomerAddress> getByCustomerId(Long customerId) {
        return addressRepository.findByCustomerId(customerId);
    }

    public CustomerAddress create(Long customerId, CustomerAddress address) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với ID: " + customerId));
        address.setCustomer(customer);
        return addressRepository.save(address);
    }

    public CustomerAddress update(Long id, CustomerAddress addressDetails) {
        CustomerAddress existing = addressRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy địa chỉ với ID: " + id));

        existing.setReceiverName(addressDetails.getReceiverName());
        existing.setReceiverPhone(addressDetails.getReceiverPhone());
        existing.setAddressLine(addressDetails.getAddressLine());
        existing.setWard(addressDetails.getWard());
        existing.setDistrict(addressDetails.getDistrict());
        existing.setCity(addressDetails.getCity());
        if (addressDetails.getIsDefault() != null) {
            existing.setIsDefault(addressDetails.getIsDefault());
        }

        return addressRepository.save(existing);
    }

    public void delete(Long id) {
        if (!addressRepository.existsById(id)) {
            throw new RuntimeException("Không tìm thấy địa chỉ với ID: " + id);
        }
        addressRepository.deleteById(id);
    }
}
