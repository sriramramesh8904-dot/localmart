package com.localmart.controller;

import com.localmart.dto.*;
import com.localmart.entity.OrderStatus;
import com.localmart.entity.User;
import com.localmart.service.CustomUserDetails;
import com.localmart.service.OrderService;
import com.localmart.service.ProductService;
import com.localmart.service.ShopService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/owner")
public class ShopOwnerController {

    @Autowired
    private ShopService shopService;

    @Autowired
    private ProductService productService;

    @Autowired
    private OrderService orderService;

    @GetMapping("/shop")
    public ResponseEntity<ApiResponse<ShopDto>> getMyShop(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        User owner = userDetails.getUser();
        ShopDto shop = shopService.getShopByOwner(owner);
        return ResponseEntity.ok(ApiResponse.success(shop));
    }

    @PutMapping("/shop")
    public ResponseEntity<ApiResponse<ShopDto>> updateMyShop(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody ShopDto dto) {
        User owner = userDetails.getUser();
        ShopDto updated = shopService.updateShopProfile(owner, dto);
        return ResponseEntity.ok(ApiResponse.success("Shop profile updated successfully", updated));
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getMyProducts(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        User owner = userDetails.getUser();
        ShopDto shop = shopService.getShopByOwner(owner);
        List<ProductDto> products = productService.getProductsByShop(shop.getId());
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @PostMapping(value = "/products", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<ApiResponse<ProductDto>> createProductWithImage(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam("name") String name,
            @RequestParam("price") Double price,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "stockQuantity", required = false, defaultValue = "0") Integer stockQuantity,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "imageUrl", required = false) String imageUrl) throws IOException {

        User owner = userDetails.getUser();
        ProductDto dto = ProductDto.builder()
                .name(name)
                .price(price)
                .description(description)
                .stockQuantity(stockQuantity)
                .imageUrl(imageUrl)
                .build();

        ProductDto created = productService.createProduct(owner, dto, image);
        return ResponseEntity.ok(ApiResponse.success("Product created successfully", created));
    }

    @PostMapping(value = "/products", consumes = {MediaType.APPLICATION_JSON_VALUE})
    public ResponseEntity<ApiResponse<ProductDto>> createProductJson(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ProductDto dto) throws IOException {

        User owner = userDetails.getUser();
        ProductDto created = productService.createProduct(owner, dto, null);
        return ResponseEntity.ok(ApiResponse.success("Product created successfully", created));
    }

    @PutMapping(value = "/products/{id}", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<ApiResponse<ProductDto>> updateProductWithImage(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "price", required = false) Double price,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "stockQuantity", required = false) Integer stockQuantity,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "imageUrl", required = false) String imageUrl) throws IOException {

        User owner = userDetails.getUser();
        ProductDto dto = ProductDto.builder()
                .name(name)
                .price(price)
                .description(description)
                .stockQuantity(stockQuantity)
                .imageUrl(imageUrl)
                .build();

        ProductDto updated = productService.updateProduct(owner, id, dto, image);
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", updated));
    }

    @PutMapping(value = "/products/{id}", consumes = {MediaType.APPLICATION_JSON_VALUE})
    public ResponseEntity<ApiResponse<ProductDto>> updateProductJson(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @RequestBody ProductDto dto) throws IOException {

        User owner = userDetails.getUser();
        ProductDto updated = productService.updateProduct(owner, id, dto, null);
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", updated));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        User owner = userDetails.getUser();
        productService.deleteProduct(owner, id);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", null));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderResponseDto>>> getShopOrders(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(value = "status", required = false) OrderStatus status) {
        User owner = userDetails.getUser();
        List<OrderResponseDto> orders = orderService.getShopOrders(owner, status);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<ApiResponse<OrderResponseDto>> updateOrderStatus(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        User owner = userDetails.getUser();
        OrderResponseDto updated = orderService.updateOrderStatus(owner, orderId, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Order status updated to " + request.getStatus(), updated));
    }
}
