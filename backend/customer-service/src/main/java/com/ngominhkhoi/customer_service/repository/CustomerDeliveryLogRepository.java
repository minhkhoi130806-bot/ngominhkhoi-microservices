package com.ngominhkhoi.customer_service.repository;

import com.ngominhkhoi.customer_service.entity.CustomerDeliveryLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomerDeliveryLogRepository extends JpaRepository<CustomerDeliveryLog, Long> {
    List<CustomerDeliveryLog> findByCustomerIdOrderByProcessedAtDesc(Long customerId);
}
