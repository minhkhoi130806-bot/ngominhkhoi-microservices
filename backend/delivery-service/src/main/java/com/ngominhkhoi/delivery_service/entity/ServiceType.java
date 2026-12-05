package com.ngominhkhoi.delivery_service.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.Nationalized;

import java.math.BigDecimal;

@Entity
@Table(name = "service_types")
public class ServiceType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Tên loại dịch vụ không được để trống")
    @Nationalized
    @Column(name = "name", nullable = false)
    private String name;

    @NotBlank(message = "Mã loại dịch vụ không được để trống")
    @Column(name = "code", nullable = false, unique = true, length = 50)
    private String code;

    @NotNull(message = "Cước phí cơ bản không được để trống")
    @DecimalMin(value = "0.0", inclusive = true, message = "Cước phí phải lớn hơn hoặc bằng 0")
    @Column(name = "base_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal basePrice;

    @DecimalMin(value = "0.0", inclusive = true, message = "Cước phí mỗi kg phải lớn hơn hoặc bằng 0")
    @Column(name = "price_per_kg", precision = 12, scale = 2)
    private BigDecimal pricePerKg;

    @Column(name = "estimated_hours")
    private Integer estimatedHours;

    @Nationalized
    @Column(name = "description", length = 500)
    private String description;

    public ServiceType() {
    }

    public ServiceType(Long id, String name, String code, BigDecimal basePrice,
                       BigDecimal pricePerKg, Integer estimatedHours, String description) {
        this.id = id;
        this.name = name;
        this.code = code;
        this.basePrice = basePrice;
        this.pricePerKg = pricePerKg;
        this.estimatedHours = estimatedHours;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public BigDecimal getBasePrice() {
        return basePrice;
    }

    public void setBasePrice(BigDecimal basePrice) {
        this.basePrice = basePrice;
    }

    public BigDecimal getPricePerKg() {
        return pricePerKg;
    }

    public void setPricePerKg(BigDecimal pricePerKg) {
        this.pricePerKg = pricePerKg;
    }

    public Integer getEstimatedHours() {
        return estimatedHours;
    }

    public void setEstimatedHours(Integer estimatedHours) {
        this.estimatedHours = estimatedHours;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
