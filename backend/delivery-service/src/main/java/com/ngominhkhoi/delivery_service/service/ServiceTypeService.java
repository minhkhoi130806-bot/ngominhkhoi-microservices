package com.ngominhkhoi.delivery_service.service;

import com.ngominhkhoi.delivery_service.entity.ServiceType;
import com.ngominhkhoi.delivery_service.repository.ServiceTypeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ServiceTypeService {

    private final ServiceTypeRepository repository;

    public ServiceTypeService(ServiceTypeRepository repository) {
        this.repository = repository;
    }

    public List<ServiceType> getAll() {
        return repository.findAll();
    }

    public Optional<ServiceType> getById(Long id) {
        return repository.findById(id);
    }

    public ServiceType create(ServiceType serviceType) {
        if (repository.existsByCode(serviceType.getCode())) {
            throw new IllegalArgumentException("Mã loại dịch vụ đã tồn tại: " + serviceType.getCode());
        }
        return repository.save(serviceType);
    }

    public ServiceType update(Long id, ServiceType details) {
        ServiceType existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại dịch vụ với ID: " + id));

        if (!existing.getCode().equals(details.getCode()) && repository.existsByCode(details.getCode())) {
            throw new IllegalArgumentException("Mã loại dịch vụ đã tồn tại: " + details.getCode());
        }

        existing.setName(details.getName());
        existing.setCode(details.getCode());
        existing.setBasePrice(details.getBasePrice());
        existing.setPricePerKg(details.getPricePerKg());
        existing.setEstimatedHours(details.getEstimatedHours());
        existing.setDescription(details.getDescription());

        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Không tìm thấy loại dịch vụ với ID: " + id);
        }
        repository.deleteById(id);
    }
}
