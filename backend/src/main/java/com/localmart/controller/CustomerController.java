package com.localmart.controller;

import com.localmart.dto.*;
import com.localmart.entity.User;
import com.localmart.exception.BadRequestException;
import com.localmart.service.CustomUserDetails;
import com.localmart.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer")
public class CustomerController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<PaymentOrderResponse>> checkout(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CheckoutRequest request) {
        User customer = userDetails.getUser();
        PaymentOrderResponse response = orderService.initiateCheckout(customer, request);
        return ResponseEntity.ok(ApiResponse.success("Checkout initiated. Complete payment via UPI.", response));
    }

    @PostMapping("/checkout/cod")
    public ResponseEntity<ApiResponse<OrderResponseDto>> checkoutCod(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CheckoutRequest request) {
        User customer = userDetails.getUser();
        OrderResponseDto response = orderService.createCodOrder(customer, request);
        return ResponseEntity.ok(ApiResponse.success("Cash on Delivery order placed successfully!", response));
    }

    @PostMapping("/payment/verify")
    public ResponseEntity<ApiResponse<OrderResponseDto>> verifyPayment(
            @Valid @RequestBody PaymentVerificationRequest request) {
        OrderResponseDto confirmedOrder = orderService.verifyAndConfirmPayment(request);
        return ResponseEntity.ok(ApiResponse.success("Payment verified and order confirmed successfully!", confirmedOrder));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderResponseDto>>> getMyOrders(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        User customer = userDetails.getUser();
        List<OrderResponseDto> orders = orderService.getCustomerOrders(customer);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }
}
