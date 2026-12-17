package com.ngominhkhoi.customer_service.repository;

import com.ngominhkhoi.customer_service.entity.CustomerAddress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerAddressRepository extends JpaRepository<CustomerAddress, Long> {
    @Query("SELECT c FROM CustomerAddress c WHERE c.customer.id = :customerId")
    List<CustomerAddress> findByCustomerId(@Param("customerId") Long customerId);
}
