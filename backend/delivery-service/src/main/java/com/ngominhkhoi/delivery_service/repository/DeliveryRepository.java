package com.ngominhkhoi.delivery_service.repository;

import com.ngominhkhoi.delivery_service.entity.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    Optional<Delivery> findByTrackingNumber(String trackingNumber);
    List<Delivery> findByCustomerId(Long customerId);
    List<Delivery> findByStatus(String status);
}
