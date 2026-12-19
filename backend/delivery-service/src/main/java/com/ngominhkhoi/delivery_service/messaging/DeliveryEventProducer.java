package com.ngominhkhoi.delivery_service.messaging;

import com.ngominhkhoi.delivery_service.config.RabbitMQConfig;
import com.ngominhkhoi.delivery_service.dto.DeliveryEventMessage;
import com.ngominhkhoi.delivery_service.dto.DriverAssignmentMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

/**
 * GIAO TIẾP BẤT ĐỒNG BỘ (Asynchronous - RabbitMQ Producer):
 * Đẩy thông điệp JSON sang Exchange của RabbitMQ, không cần chờ Customer Service xử lý xong.
 */
@Component
public class DeliveryEventProducer {

    private static final Logger log = LoggerFactory.getLogger(DeliveryEventProducer.class);
    private final RabbitTemplate rabbitTemplate;

    public DeliveryEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendDeliveryEvent(DeliveryEventMessage event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.DELIVERY_EXCHANGE,
                RabbitMQConfig.DELIVERY_ROUTING_KEY,
                event
        );
        log.info("[RabbitMQ Producer - Bất đồng bộ] Đã gửi event [{}] tới Exchange={}, RoutingKey={}, tracking={}",
                event.eventType(), RabbitMQConfig.DELIVERY_EXCHANGE, RabbitMQConfig.DELIVERY_ROUTING_KEY, event.trackingNumber());
    }

    public void sendDriverAssignment(DriverAssignmentMessage message) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.DRIVER_EXCHANGE,
                RabbitMQConfig.DRIVER_ROUTING_KEY,
                message
        );
        log.info("[RabbitMQ Producer - Bất đồng bộ] Đã gửi thông báo phân công tài xế driverId={}, tracking={}",
                message.driverId(), message.trackingNumber());
    }
}
