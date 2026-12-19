package com.ngominhkhoi.customer_service.messaging;

import com.ngominhkhoi.customer_service.config.RabbitMQConfig;
import com.ngominhkhoi.customer_service.dto.DeliveryEventMessage;
import com.ngominhkhoi.customer_service.entity.CustomerDeliveryLog;
import com.ngominhkhoi.customer_service.repository.CustomerDeliveryLogRepository;
import com.ngominhkhoi.customer_service.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Set;

/**
 * GIAO TIẾP BẤT ĐỒNG BỘ (Asynchronous - RabbitMQ Consumer):
 * Lắng nghe Queue trên RabbitMQ, kiểm tra chống trùng lặp và lưu lịch sử giao hàng vào MySQL.
 */
@Component
public class DeliveryEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(DeliveryEventConsumer.class);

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

        String normalizedStatus = event.status().trim().toUpperCase();
        String normalizedEventType = event.eventType().trim();
        if (event.occurredAt() != null && logRepository.existsByDeliveryIdAndEventTypeAndStatusAndOccurredAt(
                event.deliveryId(), normalizedEventType, normalizedStatus, event.occurredAt())) {
            log.warn("Bỏ qua message trùng lặp cho deliveryId={}, eventType={}, status={}, occurredAt={}",
                    event.deliveryId(), normalizedEventType, normalizedStatus, event.occurredAt());
            return;
        }

        CustomerDeliveryLog deliveryLog = new CustomerDeliveryLog();
        deliveryLog.setDeliveryId(event.deliveryId());
        deliveryLog.setTrackingNumber(event.trackingNumber().trim());
        deliveryLog.setCustomerId(event.customerId());
        deliveryLog.setStatus(normalizedStatus);
        deliveryLog.setTotalFee(event.totalFee());
        deliveryLog.setEventType(normalizedEventType);
        deliveryLog.setOccurredAt(event.occurredAt());

        CustomerDeliveryLog saved = logRepository.save(deliveryLog);
        log.info("CustomerConsumer - Đã lưu lịch sử giao hàng id={} cho customerId={}, tracking={}, status={}",
                saved.getId(), saved.getCustomerId(), saved.getTrackingNumber(), saved.getStatus());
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
