package com.ngominhkhoi.delivery_service.service;

import com.ngominhkhoi.delivery_service.dto.ServiceTypeRequest;
import com.ngominhkhoi.delivery_service.dto.ServiceTypeResponse;
import com.ngominhkhoi.delivery_service.entity.ServiceType;
import com.ngominhkhoi.delivery_service.exception.ResourceNotFoundException;
import com.ngominhkhoi.delivery_service.repository.ServiceTypeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ServiceTypeService {

    private final ServiceTypeRepository repository;

    public ServiceTypeService(ServiceTypeRepository repository) {
        this.repository = repository;
    }

    public static ServiceTypeResponse toResponse(ServiceType serviceType) {
        return new ServiceTypeResponse(
                serviceType.getId(),
                serviceType.getName(),
                serviceType.getCode(),
                serviceType.getBasePrice(),
                serviceType.getPricePerKg(),
                serviceType.getEstimatedHours(),
                serviceType.getDescription()
        );
    }

    public List<ServiceTypeResponse> getAll() {
        return repository.findAll().stream()
                .map(ServiceTypeService::toResponse)
                .toList();
    }

    public ServiceTypeResponse getById(Long id) {
        ServiceType serviceType = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại dịch vụ: " + id));
        return toResponse(serviceType);
    }

    @Transactional
    public ServiceTypeResponse create(ServiceTypeRequest request) {
        String code = request.code().trim().toUpperCase();
        if (repository.existsByCode(code)) {
            throw new IllegalArgumentException("Mã loại dịch vụ đã tồn tại: " + code);
        }

        ServiceType entity = new ServiceType();
        applyRequest(entity, request, code);
        return toResponse(repository.save(entity));
    }

    @Transactional
    public ServiceTypeResponse update(Long id, ServiceTypeRequest request) {
        ServiceType existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại dịch vụ: " + id));

        String code = request.code().trim().toUpperCase();
        if (!existing.getCode().equals(code) && repository.existsByCode(code)) {
            throw new IllegalArgumentException("Mã loại dịch vụ đã tồn tại: " + code);
        }

        applyRequest(existing, request, code);
        return toResponse(repository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy loại dịch vụ: " + id);
        }
        repository.deleteById(id);
    }

    private void applyRequest(ServiceType entity, ServiceTypeRequest request, String normalizedCode) {
        entity.setName(request.name().trim());
        entity.setCode(normalizedCode);
        entity.setBasePrice(request.basePrice());
        entity.setPricePerKg(request.pricePerKg());
        entity.setEstimatedHours(request.estimatedHours());
        entity.setDescription(request.description() != null ? request.description().trim() : null);
    }
}
