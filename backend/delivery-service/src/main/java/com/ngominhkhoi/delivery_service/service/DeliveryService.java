package com.ngominhkhoi.delivery_service.service;

import com.ngominhkhoi.delivery_service.client.CustomerClient;
import com.ngominhkhoi.delivery_service.dto.CustomerResponse;
import com.ngominhkhoi.delivery_service.entity.Delivery;
import com.ngominhkhoi.delivery_service.entity.ServiceType;
import com.ngominhkhoi.delivery_service.repository.DeliveryRepository;
import com.ngominhkhoi.delivery_service.repository.ServiceTypeRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final CustomerClient customerClient;

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            ServiceTypeRepository serviceTypeRepository,
            CustomerClient customerClient) {
        this.deliveryRepository = deliveryRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.customerClient = customerClient;
    }

    public CustomerResponse getCustomer(Long customerId) {
        return customerClient.getById(customerId);
    }

    public List<Delivery> getAll() {
        return deliveryRepository.findAll();
    }

    public Optional<Delivery> getById(Long id) {
        return deliveryRepository.findById(id);
    }

    public Optional<Delivery> getByTrackingNumber(String trackingNumber) {
        return deliveryRepository.findByTrackingNumber(trackingNumber);
    }

    public List<Delivery> getByCustomerId(Long customerId) {
        return deliveryRepository.findByCustomerId(customerId);
    }

    public List<Delivery> getByStatus(String status) {
        return deliveryRepository.findByStatus(status);
    }

    public Delivery create(Delivery delivery) {
        if (delivery.getServiceType() == null || delivery.getServiceType().getId() == null) {
            throw new IllegalArgumentException("Loại dịch vụ vận chuyển không được để trống");
        }

        Long serviceTypeId = delivery.getServiceType().getId();
        ServiceType serviceType = serviceTypeRepository.findById(serviceTypeId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy loại dịch vụ với ID: " + serviceTypeId));
        delivery.setServiceType(serviceType);

        // Tự động tính cước phí nếu chưa có: basePrice + (weight * pricePerKg)
        if (delivery.getTotalFee() == null) {
            BigDecimal fee = serviceType.getBasePrice();
            if (delivery.getWeightKg() != null && serviceType.getPricePerKg() != null) {
                BigDecimal weightFee = serviceType.getPricePerKg().multiply(BigDecimal.valueOf(delivery.getWeightKg()));
                fee = fee.add(weightFee);
            }
            delivery.setTotalFee(fee);
        }

        return deliveryRepository.save(delivery);
    }

    public Delivery update(Long id, Delivery details) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn giao hàng với ID: " + id));

        if (details.getServiceType() != null && details.getServiceType().getId() != null) {
            ServiceType serviceType = serviceTypeRepository.findById(details.getServiceType().getId())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy loại dịch vụ với ID: " + details.getServiceType().getId()));
            existing.setServiceType(serviceType);
        }

        existing.setSenderName(details.getSenderName());
        existing.setSenderPhone(details.getSenderPhone());
        existing.setSenderAddress(details.getSenderAddress());
        existing.setReceiverName(details.getReceiverName());
        existing.setReceiverPhone(details.getReceiverPhone());
        existing.setReceiverAddress(details.getReceiverAddress());
        existing.setWeightKg(details.getWeightKg());
        if (details.getTotalFee() != null) {
            existing.setTotalFee(details.getTotalFee());
        }
        if (details.getStatus() != null) {
            existing.setStatus(details.getStatus());
        }
        existing.setNote(details.getNote());

        return deliveryRepository.save(existing);
    }

    public Delivery updateStatus(Long id, String status) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn giao hàng với ID: " + id));
        existing.setStatus(status);
        return deliveryRepository.save(existing);
    }

    public void delete(Long id) {
        if (!deliveryRepository.existsById(id)) {
            throw new RuntimeException("Không tìm thấy đơn giao hàng với ID: " + id);
        }
        deliveryRepository.deleteById(id);
    }
}
