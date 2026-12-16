package com.localmart.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequest {

    @NotNull(message = "Shop ID is required")
    private Long shopId;

    @NotBlank(message = "Delivery address is required")
    private String deliveryAddress;

    @NotBlank(message = "Customer phone number is required")
    private String customerPhone;

    @NotEmpty(message = "Order must contain at least one item")
    @Valid
    private List<CartItemDto> items;

    private String paymentMethod; // "UPI" or "COD"
}
