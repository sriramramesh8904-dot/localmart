package com.localmart.service;

import com.localmart.config.RazorpayConfig;
import com.localmart.dto.*;
import com.localmart.entity.*;
import com.localmart.exception.BadRequestException;
import com.localmart.exception.ResourceNotFoundException;
import com.localmart.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final SecureRandom random = new SecureRandom();

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private RazorpayConfig razorpayConfig;

    /**
     * Generates a unique tracking ID format: ORD-XXXXXX (e.g., ORD-739104)
     */
    public String generateUniqueTrackingId() {
        String trackingId;
        do {
            int randomNum = 100000 + random.nextInt(900000);
            trackingId = "ORD-" + randomNum;
        } while (orderRepository.findByTrackingId(trackingId).isPresent());
        return trackingId;
    }

    /**
     * Customer Checkout: Validates stock, calculates total, saves order in PENDING status,
     * calls Razorpay to generate razorpayOrderId, and returns payment details.
     */
    @Transactional
    public PaymentOrderResponse initiateCheckout(User customer, CheckoutRequest request) {
        Shop shop = shopRepository.findById(request.getShopId())
                .orElseThrow(() -> new ResourceNotFoundException("Shop not found with id: " + request.getShopId()));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Order must have at least one product");
        }

        double totalAmount = 0.0;
        List<OrderItem> orderItems = new ArrayList<>();

        // Generate temporary tracking ID (finalized or retained on payment)
        String trackingId = generateUniqueTrackingId();

        Order order = Order.builder()
                .customer(customer)
                .shop(shop)
                .totalAmount(0.0) // set below
                .status(OrderStatus.PENDING)
                .trackingId(trackingId)
                .deliveryAddress(request.getDeliveryAddress())
                .customerPhone(request.getCustomerPhone())
                .build();

        for (CartItemDto itemDto : request.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemDto.getProductId()));

            if (!product.getShop().getId().equals(shop.getId())) {
                throw new BadRequestException("All items in a single order must belong to the same local shop (" + shop.getName() + ")");
            }

            if (product.getStockQuantity() < itemDto.getQuantity()) {
                throw new BadRequestException("Insufficient stock for product '" + product.getName() + "'. Available: " + product.getStockQuantity());
            }

            double itemTotal = product.getPrice() * itemDto.getQuantity();
            totalAmount += itemTotal;

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .priceAtPurchase(product.getPrice())
                    .build();

            orderItems.add(orderItem);
        }

        order.setTotalAmount(totalAmount);
        order.setItems(orderItems);

        Order savedOrder = orderRepository.save(order);

        // Call Razorpay API to create order
        String razorpayOrderId = paymentService.createRazorpayOrder(savedOrder);

        // Create Payment record in PENDING state
        Payment payment = Payment.builder()
                .order(savedOrder)
                .razorpayOrderId(razorpayOrderId)
                .amount(totalAmount)
                .status(PaymentStatus.PENDING)
                .paymentMethod("UPI")
                .build();
        paymentRepository.save(payment);

        return PaymentOrderResponse.builder()
                .orderId(savedOrder.getId())
                .trackingId(savedOrder.getTrackingId())
                .razorpayOrderId(razorpayOrderId)
                .amount(totalAmount)
                .currency("INR")
                .razorpayKeyId(razorpayConfig.getKeyId())
                .customerName(customer.getName())
                .customerEmail(customer.getEmail())
                .customerPhone(request.getCustomerPhone())
                .shopName(shop.getName())
                .build();
    }

    /**
     * Customer Checkout via Cash on Delivery (COD).
     * Order confirmed immediately, stock deducted, payment marked as COD (pending upon delivery).
     */
    @Transactional
    public OrderResponseDto createCodOrder(User customer, CheckoutRequest request) {
        Shop shop = shopRepository.findById(request.getShopId())
                .orElseThrow(() -> new ResourceNotFoundException("Shop not found with id: " + request.getShopId()));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Order must have at least one product");
        }

        double totalAmount = 0.0;
        List<OrderItem> orderItems = new ArrayList<>();
        String trackingId = generateUniqueTrackingId();

        Order order = Order.builder()
                .customer(customer)
                .shop(shop)
                .totalAmount(0.0)
                .status(OrderStatus.CONFIRMED)
                .trackingId(trackingId)
                .deliveryAddress(request.getDeliveryAddress())
                .customerPhone(request.getCustomerPhone())
                .build();

        for (CartItemDto itemDto : request.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemDto.getProductId()));

            if (!product.getShop().getId().equals(shop.getId())) {
                throw new BadRequestException("All items in a single order must belong to the same local shop (" + shop.getName() + ")");
            }

            if (product.getStockQuantity() < itemDto.getQuantity()) {
                throw new BadRequestException("Insufficient stock for product '" + product.getName() + "'. Available: " + product.getStockQuantity());
            }

            double itemTotal = product.getPrice() * itemDto.getQuantity();
            totalAmount += itemTotal;

            int remainingStock = Math.max(0, product.getStockQuantity() - itemDto.getQuantity());
            product.setStockQuantity(remainingStock);
            productRepository.save(product);

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .priceAtPurchase(product.getPrice())
                    .build();

            orderItems.add(orderItem);
        }

        order.setTotalAmount(totalAmount);
        order.setItems(orderItems);

        Order savedOrder = orderRepository.save(order);

        Payment payment = Payment.builder()
                .order(savedOrder)
                .razorpayOrderId("COD_" + trackingId)
                .amount(totalAmount)
                .status(PaymentStatus.PENDING)
                .paymentMethod("COD")
                .build();
        paymentRepository.save(payment);

        log.info("COD Order {} placed successfully. Tracking ID: {}", savedOrder.getId(), savedOrder.getTrackingId());
        return mapToDto(savedOrder);
    }

    /**
     * Verifies UPI payment signature, confirms order, decrements stock, and returns finalized order.
     */
    @Transactional
    public OrderResponseDto verifyAndConfirmPayment(PaymentVerificationRequest request) {
        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found for Razorpay Order: " + request.getRazorpayOrderId()));

        Order order = payment.getOrder();

        boolean isValid = paymentService.verifySignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature()
        );

        if (!isValid) {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new BadRequestException("Invalid payment signature. Verification failed.");
        }

        // Process successful payment
        paymentService.processSuccessfulPayment(
                order,
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature(),
                "UPI"
        );

        // Update Order to CONFIRMED
        order.setStatus(OrderStatus.CONFIRMED);

        // Decrement product inventory
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            int updatedStock = Math.max(0, product.getStockQuantity() - item.getQuantity());
            product.setStockQuantity(updatedStock);
            productRepository.save(product);
        }

        Order confirmedOrder = orderRepository.save(order);
        log.info("Order {} confirmed successfully. Tracking ID: {}", confirmedOrder.getId(), confirmedOrder.getTrackingId());

        return mapToDto(confirmedOrder);
    }

    /**
     * Public Order Tracking by trackingId (e.g. ORD-12345).
     */
    public TrackingResponseDto trackOrderByTrackingId(String trackingId) {
        Order order = orderRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new ResourceNotFoundException("No order found with tracking ID: " + trackingId));

        Payment payment = paymentRepository.findByOrderId(order.getId()).orElse(null);

        List<OrderItemDto> itemDtos = order.getItems().stream()
                .map(this::mapItemToDto)
                .collect(Collectors.toList());

        return TrackingResponseDto.builder()
                .trackingId(order.getTrackingId())
                .status(order.getStatus())
                .orderId(order.getId())
                .customerName(order.getCustomer().getName())
                .shopName(order.getShop().getName())
                .shopAddress(order.getShop().getAddress())
                .shopContactNumber(order.getShop().getContactNumber())
                .deliveryAddress(order.getDeliveryAddress())
                .totalAmount(order.getTotalAmount())
                .orderDate(order.getCreatedAt())
                .paymentStatus(payment != null ? payment.getStatus().name() : "PENDING")
                .paymentMethod(payment != null ? payment.getPaymentMethod() : "UPI")
                .items(itemDtos)
                .build();
    }

    /**
     * Get Customer orders.
     */
    public List<OrderResponseDto> getCustomerOrders(User customer) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Get Shop Owner orders (optionally filtered by status).
     */
    public List<OrderResponseDto> getShopOrders(User owner, OrderStatus status) {
        Shop shop = shopRepository.findByOwner(owner)
                .orElseThrow(() -> new BadRequestException("Owner does not have a registered shop"));

        List<Order> orders;
        if (status != null) {
            orders = orderRepository.findByShopIdAndStatusOrderByCreatedAtDesc(shop.getId(), status);
        } else {
            orders = orderRepository.findByShopIdOrderByCreatedAtDesc(shop.getId());
        }

        return orders.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Shop Owner updates order status (CONFIRMED -> SHIPPED -> DELIVERED).
     */
    @Transactional
    public OrderResponseDto updateOrderStatus(User owner, Long orderId, OrderStatus newStatus) {
        Shop shop = shopRepository.findByOwner(owner)
                .orElseThrow(() -> new BadRequestException("Owner does not have a registered shop"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!order.getShop().getId().equals(shop.getId())) {
            throw new BadRequestException("You are not authorized to update orders for another shop");
        }

        order.setStatus(newStatus);
        Order updated = orderRepository.save(order);
        return mapToDto(updated);
    }

    public OrderResponseDto mapToDto(Order order) {
        Payment payment = paymentRepository.findByOrderId(order.getId()).orElse(null);

        List<OrderItemDto> itemDtos = order.getItems().stream()
                .map(this::mapItemToDto)
                .collect(Collectors.toList());

        return OrderResponseDto.builder()
                .id(order.getId())
                .trackingId(order.getTrackingId())
                .customerId(order.getCustomer().getId())
                .customerName(order.getCustomer().getName())
                .customerEmail(order.getCustomer().getEmail())
                .customerPhone(order.getCustomerPhone())
                .shopId(order.getShop().getId())
                .shopName(order.getShop().getName())
                .shopAddress(order.getShop().getAddress())
                .shopContactNumber(order.getShop().getContactNumber())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .deliveryAddress(order.getDeliveryAddress())
                .createdAt(order.getCreatedAt())
                .paymentMethod(payment != null ? payment.getPaymentMethod() : "UPI")
                .paymentStatus(payment != null ? payment.getStatus() : PaymentStatus.PENDING)
                .razorpayOrderId(payment != null ? payment.getRazorpayOrderId() : null)
                .razorpayPaymentId(payment != null ? payment.getRazorpayPaymentId() : null)
                .items(itemDtos)
                .build();
    }

    private OrderItemDto mapItemToDto(OrderItem item) {
        return OrderItemDto.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productImageUrl(item.getProduct().getImageUrl())
                .quantity(item.getQuantity())
                .priceAtPurchase(item.getPriceAtPurchase())
                .subtotal(item.getPriceAtPurchase() * item.getQuantity())
                .build();
    }
}
