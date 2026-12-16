package com.localmart.dto;

import com.localmart.entity.OrderStatus;
import com.localmart.entity.PaymentStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponseDto {
    private Long id;
    private String trackingId;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private Long shopId;
    private String shopName;
    private String shopAddress;
    private String shopContactNumber;
    private Double totalAmount;
    private OrderStatus status;
    private String deliveryAddress;
    private LocalDateTime createdAt;
    private String paymentMethod;
    private PaymentStatus paymentStatus;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private List<OrderItemDto> items;
}
