package com.ngominhkhoi.customer_service.messaging;

import com.ngominhkhoi.customer_service.config.RabbitMQConfig;
import com.ngominhkhoi.customer_service.dto.DeliveryEventMessage;
import com.ngominhkhoi.customer_service.entity.CustomerDeliveryLog;
import com.ngominhkhoi.customer_service.repository.CustomerDeliveryLogRepository;
import com.ngominhkhoi.customer_service.repository.CustomerRepository;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Set;

@Component
public class DeliveryEventConsumer {

    private static final Set<String> VALID_STATUSES = Set.of(
            "PENDING", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "CANCELLED"
    );

    private final CustomerRepository customerRepository;
    private final CustomerDeliveryLogRepository logRepository;

    public DeliveryEventConsumer(
            CustomerRepository customerRepository,
            CustomerDeliveryLogRepository logRepository) {
        this.customerRepository = customerRepository;
        this.logRepository = logRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.CUSTOMER_DELIVERY_QUEUE)
    public void handleDeliveryEvent(DeliveryEventMessage event) {
        System.out.println("CustomerConsumer - Nhận event [" + Thread.currentThread().getName() + "]: " + event);

        validateEvent(event);

        CustomerDeliveryLog log = new CustomerDeliveryLog();
        log.setDeliveryId(event.deliveryId());
        log.setTrackingNumber(event.trackingNumber().trim());
        log.setCustomerId(event.customerId());
        log.setStatus(event.status().trim().toUpperCase());
        log.setTotalFee(event.totalFee());
        log.setEventType(event.eventType().trim());
        log.setOccurredAt(event.occurredAt());

        CustomerDeliveryLog saved = logRepository.save(log);
        System.out.println("CustomerConsumer - Đã lưu lịch sử giao hàng id=" + saved.getId()
                + " cho customerId=" + saved.getCustomerId()
                + ", tracking=" + saved.getTrackingNumber()
                + ", status=" + saved.getStatus());
    }

    private void validateEvent(DeliveryEventMessage event) {
        if (event == null) {
            reject("Message rỗng (null)");
        }
        if (event.deliveryId() == null || event.deliveryId() <= 0) {
            reject("deliveryId không hợp lệ: " + event.deliveryId());
        }
        if (event.customerId() == null || event.customerId() <= 0) {
            reject("customerId không hợp lệ: " + event.customerId());
        }
        if (event.trackingNumber() == null || event.trackingNumber().isBlank()) {
            reject("trackingNumber không được để trống");
        }
        if (event.status() == null || !VALID_STATUSES.contains(event.status().trim().toUpperCase())) {
            reject("Trạng thái giao hàng không hợp lệ: " + event.status());
        }
        if (event.eventType() == null || event.eventType().isBlank()) {
            reject("eventType không được để trống");
        }
        if (event.totalFee() != null && event.totalFee().compareTo(BigDecimal.ZERO) < 0) {
            reject("totalFee không được âm: " + event.totalFee());
        }
        if (!customerRepository.existsById(event.customerId())) {
            reject("Không tồn tại khách hàng với customerId=" + event.customerId());
        }
    }

    private void reject(String reason) {
        System.err.println("CustomerConsumer - TỪ CHỐI MESSAGE KHÔNG HỢP LỆ: " + reason);
        throw new AmqpRejectAndDontRequeueException(reason);
    }
}
