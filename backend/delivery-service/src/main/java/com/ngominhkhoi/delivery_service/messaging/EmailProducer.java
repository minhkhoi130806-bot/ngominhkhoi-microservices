package com.ngominhkhoi.delivery_service.messaging;

import com.ngominhkhoi.delivery_service.config.RabbitMQConfig;
import com.ngominhkhoi.delivery_service.dto.EmailMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class EmailProducer {

    private final RabbitTemplate rabbitTemplate;

    public EmailProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendMessage(EmailMessage message) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.QUEUE_NAME, message);
        System.out.println("Producer - Đã gửi Message JSON: " + message);
    }
}
