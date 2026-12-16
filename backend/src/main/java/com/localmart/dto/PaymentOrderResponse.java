package com.localmart.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentOrderResponse {
    private Long orderId;
    private String trackingId;
    private String razorpayOrderId;
    private Double amount;
    private String currency;
    private String razorpayKeyId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String shopName;
}
