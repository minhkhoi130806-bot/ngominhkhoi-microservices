package com.ngominhkhoi.delivery_service.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String QUEUE_NAME = "email.queue";

    public static final String DELIVERY_EXCHANGE = "delivery.exchange";
    public static final String CUSTOMER_DELIVERY_QUEUE = "customer.delivery.queue";
    public static final String DELIVERY_ROUTING_KEY = "delivery.event";

    public static final String DRIVER_EXCHANGE = "driver.exchange";
    public static final String DRIVER_ASSIGNMENT_QUEUE = "driver.assignment.queue";
    public static final String DRIVER_ROUTING_KEY = "driver.assigned";

    @Bean
    public Queue emailQueue() {
        return new Queue(QUEUE_NAME, true);
    }

    @Bean
    public DirectExchange deliveryExchange() {
        return new DirectExchange(DELIVERY_EXCHANGE, true, false);
    }

    @Bean
    public Queue customerDeliveryQueue() {
        return new Queue(CUSTOMER_DELIVERY_QUEUE, true);
    }

    @Bean
    public Binding deliveryBinding(Queue customerDeliveryQueue, DirectExchange deliveryExchange) {
        return BindingBuilder.bind(customerDeliveryQueue)
                .to(deliveryExchange)
                .with(DELIVERY_ROUTING_KEY);
    }

    @Bean
    public DirectExchange driverExchange() {
        return new DirectExchange(DRIVER_EXCHANGE, true, false);
    }

    @Bean
    public Queue driverAssignmentQueue() {
        return new Queue(DRIVER_ASSIGNMENT_QUEUE, true);
    }

    @Bean
    public Binding driverBinding(Queue driverAssignmentQueue, DirectExchange driverExchange) {
        return BindingBuilder.bind(driverAssignmentQueue)
                .to(driverExchange)
                .with(DRIVER_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}
