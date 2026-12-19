package com.ngominhkhoi.delivery_service.service;

import com.ngominhkhoi.delivery_service.client.CustomerClient;
import com.ngominhkhoi.delivery_service.client.DriverClient;
import com.ngominhkhoi.delivery_service.dto.CustomerAddressResponse;
import com.ngominhkhoi.delivery_service.dto.CustomerResponse;
import com.ngominhkhoi.delivery_service.dto.DeliveryEventMessage;
import com.ngominhkhoi.delivery_service.dto.DeliveryRequest;
import com.ngominhkhoi.delivery_service.dto.DeliveryResponse;
import com.ngominhkhoi.delivery_service.dto.DriverAssignmentMessage;
import com.ngominhkhoi.delivery_service.dto.DriverResponse;
import com.ngominhkhoi.delivery_service.entity.Delivery;
import com.ngominhkhoi.delivery_service.entity.ServiceType;
import com.ngominhkhoi.delivery_service.exception.ResourceNotFoundException;
import com.ngominhkhoi.delivery_service.messaging.DeliveryEventProducer;
import com.ngominhkhoi.delivery_service.repository.DeliveryRepository;
import com.ngominhkhoi.delivery_service.repository.ServiceTypeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class DeliveryService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "PENDING", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "CANCELLED"
    );
    private static final Set<String> TERMINAL_STATUSES = Set.of("DELIVERED", "CANCELLED");

    private final DeliveryRepository deliveryRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final CustomerClient customerClient;
    private final DriverClient driverClient;
    private final DeliveryEventProducer deliveryEventProducer;

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            ServiceTypeRepository serviceTypeRepository,
            CustomerClient customerClient,
            DriverClient driverClient,
            DeliveryEventProducer deliveryEventProducer) {
        this.deliveryRepository = deliveryRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.customerClient = customerClient;
        this.driverClient = driverClient;
        this.deliveryEventProducer = deliveryEventProducer;
    }

    public CustomerResponse getCustomer(Long customerId) {
        return customerClient.getById(customerId);
    }

    public List<DeliveryResponse> getAll() {
        return deliveryRepository.findAll().stream()
                .map(d -> toResponse(d, null))
                .toList();
    }

    public List<DeliveryResponse> getByStatus(String status) {
        return deliveryRepository.findByStatus(status).stream()
                .map(d -> toResponse(d, null))
                .toList();
    }

    public Page<DeliveryResponse> search(String keyword, String status, int page, int size) {
        String normalizedKeyword = keyword != null ? keyword.trim() : null;
        String normalizedStatus = status != null ? status.trim() : null;
        return deliveryRepository.searchDeliveries(
                        normalizedKeyword,
                        normalizedStatus,
                        PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by("createdAt").descending()))
                .map(d -> toResponse(d, null));
    }

    public DeliveryResponse getById(Long id) {
        Delivery delivery = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn giao hàng: " + id));
        return toResponse(delivery, null);
    }

    public DeliveryResponse getByTrackingNumber(String trackingNumber) {
        Delivery delivery = deliveryRepository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vận đơn: " + trackingNumber));
        return toResponse(delivery, null);
    }

    public List<DeliveryResponse> getByCustomerId(Long customerId) {
        return deliveryRepository.findByCustomerId(customerId).stream()
                .map(d -> toResponse(d, null))
                .toList();
    }

    @Transactional
    public DeliveryResponse create(DeliveryRequest request) {
        // 1. Gọi Customer Service qua RestClient để kiểm tra và lấy thông tin khách hàng
        CustomerResponse customer = customerClient.getById(request.customerId());
        if (customer == null) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng tại Customer Service: " + request.customerId());
        }
        if ("INACTIVE".equalsIgnoreCase(customer.status())) {
            throw new IllegalArgumentException("Khách hàng đang ở trạng thái INACTIVE, không thể tạo đơn giao hàng");
        }

        // 2. Lấy gói dịch vụ vận chuyển
        ServiceType serviceType = serviceTypeRepository.findById(request.serviceTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại dịch vụ: " + request.serviceTypeId()));

        // 3. Nếu chọn addressId từ sổ địa chỉ, gọi Customer Service lấy chi tiết địa chỉ nhận
        CustomerAddressResponse selectedAddress = null;
        if (request.addressId() != null) {
            selectedAddress = customerClient.getAddressById(request.addressId());
            if (selectedAddress == null || !Objects.equals(selectedAddress.customerId(), customer.id())) {
                throw new IllegalArgumentException("Địa chỉ không thuộc về khách hàng đã chọn");
            }
        }

        Delivery delivery = new Delivery();
        delivery.setCustomerId(customer.id());
        delivery.setServiceType(serviceType);
        applyDeliveryDetails(delivery, request, customer, selectedAddress);
        delivery.setTotalFee(calculateFee(serviceType, request.weightKg()));

        Delivery saved = deliveryRepository.save(delivery);
        // 4. [BẤT ĐỒNG BỘ - RabbitMQ] Gửi sự kiện tạo đơn sang Customer Service lưu lịch sử (không chặn response)
        deliveryEventProducer.sendDeliveryEvent(new DeliveryEventMessage(
                saved.getId(),
                saved.getTrackingNumber(),
                saved.getCustomerId(),
                saved.getStatus(),
                saved.getTotalFee(),
                "DELIVERY_CREATED",
                LocalDateTime.now()
        ));
        return toResponse(saved, customer);
    }

    @Transactional
    public DeliveryResponse update(Long id, DeliveryRequest request) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn giao hàng: " + id));

        if (!"PENDING".equalsIgnoreCase(existing.getStatus()) && !"PICKED_UP".equalsIgnoreCase(existing.getStatus())) {
            throw new IllegalArgumentException(
                    "Chỉ có thể chỉnh sửa đơn ở trạng thái PENDING hoặc PICKED_UP (hiện tại: " + existing.getStatus() + ")"
            );
        }

        CustomerResponse customer = customerClient.getById(request.customerId());
        if (customer == null) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng tại Customer Service: " + request.customerId());
        }

        ServiceType serviceType = serviceTypeRepository.findById(request.serviceTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại dịch vụ: " + request.serviceTypeId()));

        CustomerAddressResponse selectedAddress = null;
        if (request.addressId() != null) {
            selectedAddress = customerClient.getAddressById(request.addressId());
            if (selectedAddress == null || !Objects.equals(selectedAddress.customerId(), customer.id())) {
                throw new IllegalArgumentException("Địa chỉ không thuộc về khách hàng đã chọn");
            }
        }

        existing.setCustomerId(customer.id());
        existing.setServiceType(serviceType);
        applyDeliveryDetails(existing, request, customer, selectedAddress);
        existing.setTotalFee(calculateFee(serviceType, request.weightKg()));

        return toResponse(deliveryRepository.save(existing), customer);
    }

    @Transactional
    public DeliveryResponse updateStatus(Long id, String status) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn giao hàng: " + id));

        String normalizedStatus = status != null ? status.trim().toUpperCase() : "";
        if (!VALID_STATUSES.contains(normalizedStatus)) {
            throw new IllegalArgumentException("Trạng thái giao hàng không hợp lệ: " + status);
        }
        String currentStatus = existing.getStatus() != null ? existing.getStatus().toUpperCase() : "";
        if (TERMINAL_STATUSES.contains(currentStatus) && !currentStatus.equals(normalizedStatus)) {
            throw new IllegalArgumentException(
                    "Đơn hàng đã ở trạng thái kết thúc (" + currentStatus + "), không thể chuyển sang " + normalizedStatus
            );
        }

        existing.setStatus(normalizedStatus);
        Delivery saved = deliveryRepository.save(existing);
        // [BẤT ĐỒNG BỘ - RabbitMQ] Gửi sự kiện cập nhật trạng thái sang Customer Service lưu lịch sử
        deliveryEventProducer.sendDeliveryEvent(new DeliveryEventMessage(
                saved.getId(),
                saved.getTrackingNumber(),
                saved.getCustomerId(),
                saved.getStatus(),
                saved.getTotalFee(),
                "DELIVERY_STATUS_UPDATED",
                LocalDateTime.now()
        ));
        return toResponse(saved, null);
    }

    /**
     * PHÂN CÔNG TÀI XẾ:
     * 1. [ĐỒNG BỘ - RestClient] Gọi Driver Service kiểm tra tài xế & trạng thái AVAILABLE.
     * 2. Cập nhật tài xế cho đơn hàng (nếu đang PENDING thì chuyển sang PICKED_UP).
     * 3. [BẤT ĐỒNG BỘ - RabbitMQ] Gửi thông báo phân công cho tài xế qua driver.exchange.
     */
    @Transactional
    public DeliveryResponse assignDriver(Long id, Long driverId) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn giao hàng: " + id));

        String currentStatus = existing.getStatus() != null ? existing.getStatus().toUpperCase() : "";
        if (!"PENDING".equals(currentStatus) && !"PICKED_UP".equals(currentStatus)) {
            throw new IllegalArgumentException(
                    "Chỉ có thể phân công tài xế cho đơn ở trạng thái PENDING hoặc PICKED_UP (hiện tại: " + currentStatus + ")"
            );
        }

        DriverResponse driver = driverClient.getById(driverId);
        if (driver == null) {
            throw new ResourceNotFoundException("Không tìm thấy tài xế tại Driver Service: " + driverId);
        }
        if (!"AVAILABLE".equalsIgnoreCase(driver.status())) {
            throw new IllegalArgumentException("Tài xế " + driver.fullName() + " hiện không sẵn sàng (" + driver.status() + ")");
        }

        existing.setDriverId(driver.id());
        existing.setDriverName(driver.fullName());
        boolean statusChanged = false;
        if ("PENDING".equals(currentStatus)) {
            existing.setStatus("PICKED_UP");
            statusChanged = true;
        }

        Delivery saved = deliveryRepository.save(existing);

        deliveryEventProducer.sendDriverAssignment(new DriverAssignmentMessage(
                saved.getId(),
                saved.getTrackingNumber(),
                driver.id(),
                driver.fullName(),
                saved.getSenderAddress(),
                saved.getReceiverName(),
                saved.getReceiverAddress(),
                LocalDateTime.now()
        ));

        if (statusChanged) {
            deliveryEventProducer.sendDeliveryEvent(new DeliveryEventMessage(
                    saved.getId(),
                    saved.getTrackingNumber(),
                    saved.getCustomerId(),
                    saved.getStatus(),
                    saved.getTotalFee(),
                    "DELIVERY_STATUS_UPDATED",
                    LocalDateTime.now()
            ));
        }

        return toResponse(saved, null);
    }

    @Transactional
    public void delete(Long id) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn giao hàng: " + id));
        String currentStatus = existing.getStatus() != null ? existing.getStatus().toUpperCase() : "";
        if ("IN_TRANSIT".equals(currentStatus) || "DELIVERED".equals(currentStatus)) {
            throw new IllegalArgumentException(
                    "Không thể xóa đơn giao hàng đang giao hoặc đã hoàn thành (" + currentStatus + ")"
            );
        }
        deliveryRepository.delete(existing);
    }

    private void applyDeliveryDetails(
            Delivery delivery,
            DeliveryRequest request,
            CustomerResponse customer,
            CustomerAddressResponse selectedAddress) {

        String senderName = firstNonBlank(request.senderName(), customer.fullName());
        String senderPhone = firstNonBlank(request.senderPhone(), customer.phone());

        String receiverName = firstNonBlank(
                request.receiverName(),
                selectedAddress != null ? selectedAddress.receiverName() : null
        );
        String receiverPhone = firstNonBlank(
                request.receiverPhone(),
                selectedAddress != null ? selectedAddress.receiverPhone() : null
        );
        String receiverAddress = firstNonBlank(
                request.receiverAddress(),
                selectedAddress != null ? formatAddress(selectedAddress) : null
        );

        if (isBlank(receiverName) || isBlank(receiverPhone) || isBlank(receiverAddress)) {
            throw new IllegalArgumentException("Thông tin người nhận (tên, số điện thoại, địa chỉ) không được để trống");
        }

        delivery.setSenderName(senderName);
        delivery.setSenderPhone(senderPhone);
        delivery.setSenderAddress(request.senderAddress().trim());
        delivery.setReceiverName(receiverName);
        delivery.setReceiverPhone(receiverPhone);
        delivery.setReceiverAddress(receiverAddress);
        delivery.setWeightKg(request.weightKg());
        delivery.setNote(request.note() != null ? request.note().trim() : null);
    }

    private BigDecimal calculateFee(ServiceType serviceType, Double weightKg) {
        BigDecimal fee = serviceType.getBasePrice() != null ? serviceType.getBasePrice() : BigDecimal.ZERO;
        if (weightKg != null && serviceType.getPricePerKg() != null) {
            BigDecimal weightFee = serviceType.getPricePerKg().multiply(BigDecimal.valueOf(weightKg));
            fee = fee.add(weightFee);
        }
        return fee.setScale(2, RoundingMode.HALF_UP);
    }

    private String formatAddress(CustomerAddressResponse addr) {
        return Stream.of(addr.addressLine(), addr.ward(), addr.district(), addr.city())
                .filter(s -> s != null && !s.isBlank())
                .collect(Collectors.joining(", "));
    }

    private String firstNonBlank(String primary, String fallback) {
        if (primary != null && !primary.isBlank()) {
            return primary.trim();
        }
        return fallback != null ? fallback.trim() : null;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private DeliveryResponse toResponse(Delivery d, CustomerResponse customer) {
        ServiceType st = d.getServiceType();
        return new DeliveryResponse(
                d.getId(),
                d.getTrackingNumber(),
                d.getCustomerId(),
                customer != null ? customer.fullName() : d.getSenderName(),
                customer != null ? customer.phone() : d.getSenderPhone(),
                st != null ? st.getId() : null,
                st != null ? st.getName() : null,
                st != null ? st.getCode() : null,
                d.getSenderName(),
                d.getSenderPhone(),
                d.getSenderAddress(),
                d.getReceiverName(),
                d.getReceiverPhone(),
                d.getReceiverAddress(),
                d.getWeightKg(),
                d.getTotalFee(),
                d.getStatus(),
                d.getNote(),
                d.getCreatedAt(),
                d.getUpdatedAt(),
                d.getDriverId(),
                d.getDriverName()
        );
    }
}
