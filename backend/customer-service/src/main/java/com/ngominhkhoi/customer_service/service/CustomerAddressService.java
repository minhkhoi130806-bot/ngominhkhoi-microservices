package com.ngominhkhoi.customer_service.service;

import com.ngominhkhoi.customer_service.dto.CustomerAddressRequest;
import com.ngominhkhoi.customer_service.dto.CustomerAddressResponse;
import com.ngominhkhoi.customer_service.entity.Customer;
import com.ngominhkhoi.customer_service.entity.CustomerAddress;
import com.ngominhkhoi.customer_service.exception.ResourceNotFoundException;
import com.ngominhkhoi.customer_service.repository.CustomerAddressRepository;
import com.ngominhkhoi.customer_service.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerAddressService {

    private final CustomerAddressRepository addressRepository;
    private final CustomerRepository customerRepository;

    public CustomerAddressService(CustomerAddressRepository addressRepository, CustomerRepository customerRepository) {
        this.addressRepository = addressRepository;
        this.customerRepository = customerRepository;
    }

    public List<CustomerAddressResponse> getAll() {
        return addressRepository.findAll().stream()
                .map(CustomerService::toAddressResponse)
                .toList();
    }

    public CustomerAddressResponse getById(Long id) {
        CustomerAddress address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ: " + id));
        return CustomerService.toAddressResponse(address);
    }

    public List<CustomerAddressResponse> getByCustomerId(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng: " + customerId);
        }
        return addressRepository.findByCustomerId(customerId).stream()
                .map(CustomerService::toAddressResponse)
                .toList();
    }

    @Transactional
    public CustomerAddressResponse create(Long customerId, CustomerAddressRequest request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + customerId));

        CustomerAddress address = new CustomerAddress();
        address.setCustomer(customer);
        applyRequest(address, request);

        if (Boolean.TRUE.equals(address.getIsDefault())) {
            clearDefaultForCustomer(customerId, null);
        }

        return CustomerService.toAddressResponse(addressRepository.save(address));
    }

    @Transactional
    public CustomerAddressResponse update(Long id, CustomerAddressRequest request) {
        CustomerAddress existing = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ: " + id));

        applyRequest(existing, request);
        if (Boolean.TRUE.equals(existing.getIsDefault()) && existing.getCustomerId() != null) {
            clearDefaultForCustomer(existing.getCustomerId(), existing.getId());
        }

        return CustomerService.toAddressResponse(addressRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        if (!addressRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy địa chỉ: " + id);
        }
        addressRepository.deleteById(id);
    }

    private void applyRequest(CustomerAddress address, CustomerAddressRequest request) {
        address.setReceiverName(request.receiverName().trim());
        address.setReceiverPhone(request.receiverPhone().trim());
        address.setAddressLine(request.addressLine().trim());
        address.setWard(request.ward() != null ? request.ward().trim() : null);
        address.setDistrict(request.district() != null ? request.district().trim() : null);
        address.setCity(request.city() != null ? request.city().trim() : null);
        if (request.isDefault() != null) {
            address.setIsDefault(request.isDefault());
        }
    }

    private void clearDefaultForCustomer(Long customerId, Long keepId) {
        List<CustomerAddress> addresses = addressRepository.findByCustomerId(customerId);
        for (CustomerAddress addr : addresses) {
            if (!addr.getId().equals(keepId) && Boolean.TRUE.equals(addr.getIsDefault())) {
                addr.setIsDefault(false);
                addressRepository.save(addr);
            }
        }
    }
}
