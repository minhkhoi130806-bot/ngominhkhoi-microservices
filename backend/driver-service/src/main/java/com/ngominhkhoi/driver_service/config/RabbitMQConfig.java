package com.ngominhkhoi.driver_service.config;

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

    public static final String DRIVER_EXCHANGE = "driver.exchange";
    public static final String DRIVER_ASSIGNMENT_QUEUE = "driver.assignment.queue";
    public static final String DRIVER_ROUTING_KEY = "driver.assigned";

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
