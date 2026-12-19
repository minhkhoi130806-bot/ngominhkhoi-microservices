package com.ngominhkhoi.driver_service.service;

import com.ngominhkhoi.driver_service.dto.DriverRequest;
import com.ngominhkhoi.driver_service.dto.DriverResponse;
import com.ngominhkhoi.driver_service.entity.Driver;
import com.ngominhkhoi.driver_service.entity.DriverNotification;
import com.ngominhkhoi.driver_service.exception.ResourceNotFoundException;
import com.ngominhkhoi.driver_service.repository.DriverNotificationRepository;
import com.ngominhkhoi.driver_service.repository.DriverRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DriverService {

    private final DriverRepository driverRepository;
    private final DriverNotificationRepository notificationRepository;

    public DriverService(DriverRepository driverRepository, DriverNotificationRepository notificationRepository) {
        this.driverRepository = driverRepository;
        this.notificationRepository = notificationRepository;
    }

    public static DriverResponse toResponse(Driver d) {
        return new DriverResponse(
                d.getId(),
                d.getFullName(),
                d.getPhone(),
                d.getVehiclePlate(),
                d.getVehicleType(),
                d.getStatus(),
                d.getCreatedAt()
        );
    }

    public List<DriverResponse> getAll() {
        return driverRepository.findAll().stream().map(DriverService::toResponse).toList();
    }

    public Page<DriverResponse> search(String keyword, int page, int size) {
        String normalized = keyword != null ? keyword.trim() : null;
        return driverRepository.searchDrivers(
                        normalized,
                        PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by("id").descending()))
                .map(DriverService::toResponse);
    }

    public DriverResponse getById(Long id) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài xế: " + id));
        return toResponse(driver);
    }

    public List<DriverNotification> getNotifications(Long driverId) {
        return notificationRepository.findByDriverIdOrderByReceivedAtDesc(driverId);
    }

    @Transactional
    public DriverResponse create(DriverRequest request) {
        if (driverRepository.existsByPhone(request.phone().trim())) {
            throw new IllegalArgumentException("Số điện thoại tài xế đã tồn tại: " + request.phone());
        }
        Driver driver = new Driver();
        driver.setFullName(request.fullName().trim());
        driver.setPhone(request.phone().trim());
        driver.setVehiclePlate(request.vehiclePlate().trim().toUpperCase());
        driver.setVehicleType(request.vehicleType().trim());
        driver.setStatus(request.status() != null && !request.status().isBlank()
                ? request.status().trim().toUpperCase()
                : "AVAILABLE");
        return toResponse(driverRepository.save(driver));
    }

    @Transactional
    public DriverResponse update(Long id, DriverRequest request) {
        Driver existing = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài xế: " + id));
        if (!existing.getPhone().equals(request.phone().trim()) && driverRepository.existsByPhone(request.phone().trim())) {
            throw new IllegalArgumentException("Số điện thoại tài xế đã tồn tại: " + request.phone());
        }
        existing.setFullName(request.fullName().trim());
        existing.setPhone(request.phone().trim());
        existing.setVehiclePlate(request.vehiclePlate().trim().toUpperCase());
        existing.setVehicleType(request.vehicleType().trim());
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status().trim().toUpperCase());
        }
        return toResponse(driverRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        if (!driverRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy tài xế: " + id);
        }
        driverRepository.deleteById(id);
    }
}
