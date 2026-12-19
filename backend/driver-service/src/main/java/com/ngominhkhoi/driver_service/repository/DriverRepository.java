package com.ngominhkhoi.driver_service.repository;

import com.ngominhkhoi.driver_service.entity.Driver;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    boolean existsByPhone(String phone);

    @Query("SELECT d FROM Driver d WHERE (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(d.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(d.phone) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(d.vehiclePlate) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Driver> searchDrivers(@Param("keyword") String keyword, Pageable pageable);
}
