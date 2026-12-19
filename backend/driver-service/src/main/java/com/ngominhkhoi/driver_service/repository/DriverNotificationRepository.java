package com.ngominhkhoi.driver_service.repository;

import com.ngominhkhoi.driver_service.entity.DriverNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface DriverNotificationRepository extends JpaRepository<DriverNotification, Long> {
    List<DriverNotification> findByDriverIdOrderByReceivedAtDesc(Long driverId);

    boolean existsByDriverIdAndDeliveryIdAndAssignedAt(Long driverId, Long deliveryId, LocalDateTime assignedAt);
}
