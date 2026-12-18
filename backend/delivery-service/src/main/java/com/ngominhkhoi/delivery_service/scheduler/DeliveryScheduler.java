package com.ngominhkhoi.delivery_service.scheduler;

import com.ngominhkhoi.delivery_service.dto.EmailMessage;
import com.ngominhkhoi.delivery_service.entity.Delivery;
import com.ngominhkhoi.delivery_service.messaging.EmailProducer;
import com.ngominhkhoi.delivery_service.repository.DeliveryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class DeliveryScheduler {

    private static final Logger log = LoggerFactory.getLogger(DeliveryScheduler.class);

    private final DeliveryRepository deliveryRepository;
    private final EmailProducer emailProducer;

    public DeliveryScheduler(DeliveryRepository deliveryRepository, EmailProducer emailProducer) {
        this.deliveryRepository = deliveryRepository;
        this.emailProducer = emailProducer;
    }

    /**
     * Tác vụ định kỳ kiểm tra các đơn hàng PENDING quá 1 giờ chưa xử lý
     * và gửi thông báo nhắc nhở bất đồng bộ qua RabbitMQ.
     */
    @Scheduled(fixedRateString = "${app.scheduler.pending-check-ms:1800000}", initialDelay = 60000)
    public void notifyStalePendingDeliveries() {
        LocalDateTime threshold = LocalDateTime.now().minusHours(1);
        List<Delivery> staleOrders = deliveryRepository.findByStatusAndCreatedAtBefore("PENDING", threshold);

        if (staleOrders.isEmpty()) {
            log.debug("Scheduler: Không có đơn hàng PENDING quá hạn.");
            return;
        }

        String trackingList = staleOrders.stream()
                .map(Delivery::getTrackingNumber)
                .collect(Collectors.joining(", "));

        log.info("Scheduler: Phát hiện {} đơn hàng PENDING chưa xử lý: {}", staleOrders.size(), trackingList);

        emailProducer.sendMessage(new EmailMessage(
                "dispatcher@swiftship.vn",
                "[SwiftShip] Nhắc nhở " + staleOrders.size() + " đơn hàng chờ xử lý",
                "Các vận đơn đang ở trạng thái PENDING quá 1 giờ: " + trackingList
        ));
    }
}
