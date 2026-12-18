package com.ngominhkhoi.delivery_service.repository;

import com.ngominhkhoi.delivery_service.entity.Delivery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    Optional<Delivery> findByTrackingNumber(String trackingNumber);
    List<Delivery> findByCustomerId(Long customerId);
    List<Delivery> findByStatus(String status);
    List<Delivery> findByStatusAndCreatedAtBefore(String status, LocalDateTime before);

    @Query("SELECT d FROM Delivery d WHERE " +
            "(:status IS NULL OR :status = '' OR d.status = :status) AND " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(d.trackingNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(d.senderName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(d.receiverName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(d.receiverPhone) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Delivery> searchDeliveries(
            @Param("keyword") String keyword,
            @Param("status") String status,
            Pageable pageable);
}
