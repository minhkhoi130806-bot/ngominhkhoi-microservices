package com.ngominhkhoi.delivery_service.messaging;

import com.ngominhkhoi.delivery_service.config.RabbitMQConfig;
import com.ngominhkhoi.delivery_service.dto.EmailMessage;
import com.ngominhkhoi.delivery_service.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EmailConsumer {

    private final EmailService emailService;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveMessage(EmailMessage message) throws InterruptedException {
        System.out.println("Consumer - Nhận Message JSON:");
        System.out.println("  -> To: " + message.to());
        System.out.println("  -> Subject: " + message.subject());
        System.out.println("  -> Body: " + message.body());
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());
        emailService.sendEmail();
    }
}
