package com.ngominhkhoi.driver_service.messaging;

import com.ngominhkhoi.driver_service.config.RabbitMQConfig;
import com.ngominhkhoi.driver_service.dto.DriverAssignmentMessage;
import com.ngominhkhoi.driver_service.entity.DriverNotification;
import com.ngominhkhoi.driver_service.repository.DriverNotificationRepository;
import com.ngominhkhoi.driver_service.repository.DriverRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

/**
 * GIAO TIẾP BẤT ĐỒNG BỘ (Asynchronous - RabbitMQ Consumer):
 * Nhận thông báo phân công giao hàng từ Delivery Service và lưu cho tài xế.
 */
@Component
public class DriverAssignmentConsumer {

    private static final Logger log = LoggerFactory.getLogger(DriverAssignmentConsumer.class);

    private final DriverRepository driverRepository;
    private final DriverNotificationRepository notificationRepository;

    public DriverAssignmentConsumer(
            DriverRepository driverRepository,
            DriverNotificationRepository notificationRepository) {
        this.driverRepository = driverRepository;
        this.notificationRepository = notificationRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.DRIVER_ASSIGNMENT_QUEUE)
    public void handleAssignment(DriverAssignmentMessage event) {
        if (event == null || event.driverId() == null || event.deliveryId() == null) {
            throw new AmqpRejectAndDontRequeueException("Thông báo phân công tài xế không hợp lệ");
        }
        if (!driverRepository.existsById(event.driverId())) {
            throw new AmqpRejectAndDontRequeueException("Không tồn tại tài xế id=" + event.driverId());
        }
        if (event.assignedAt() != null && notificationRepository.existsByDriverIdAndDeliveryIdAndAssignedAt(
                event.driverId(), event.deliveryId(), event.assignedAt())) {
            log.warn("[RabbitMQ Consumer] Bỏ qua thông báo phân công trùng lặp cho driverId={}, deliveryId={}",
                    event.driverId(), event.deliveryId());
            return;
        }

        DriverNotification notification = new DriverNotification();
        notification.setDriverId(event.driverId());
        notification.setDeliveryId(event.deliveryId());
        notification.setTrackingNumber(event.trackingNumber());
        notification.setMessage("Phân công giao đơn " + event.trackingNumber()
                + " tới " + event.receiverName() + " (" + event.receiverAddress() + ")");
        notification.setAssignedAt(event.assignedAt());

        DriverNotification saved = notificationRepository.save(notification);
        log.info("[RabbitMQ Consumer - Bất đồng bộ] Đã lưu thông báo phân công id={} cho driverId={}, tracking={}",
                saved.getId(), saved.getDriverId(), saved.getTrackingNumber());
    }
}
