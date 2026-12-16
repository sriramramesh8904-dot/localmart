package com.localmart.dto;

import com.localmart.entity.OrderStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrackingResponseDto {
    private String trackingId;
    private OrderStatus status;
    private Long orderId;
    private String customerName;
    private String shopName;
    private String shopAddress;
    private String shopContactNumber;
    private String deliveryAddress;
    private Double totalAmount;
    private LocalDateTime orderDate;
    private String paymentStatus;
    private String paymentMethod;
    private List<OrderItemDto> items;
}
