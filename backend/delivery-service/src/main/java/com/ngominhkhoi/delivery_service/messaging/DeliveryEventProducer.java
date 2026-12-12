package com.ngominhkhoi.delivery_service.messaging;

import com.ngominhkhoi.delivery_service.config.RabbitMQConfig;
import com.ngominhkhoi.delivery_service.dto.DeliveryEventMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class DeliveryEventProducer {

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
        System.out.println("DeliveryProducer - Đã gửi event [" + event.eventType() + "] tới Exchange="
                + RabbitMQConfig.DELIVERY_EXCHANGE + ", RoutingKey=" + RabbitMQConfig.DELIVERY_ROUTING_KEY
                + " -> " + event);
    }
}
