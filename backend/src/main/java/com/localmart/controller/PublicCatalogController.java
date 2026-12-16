package com.localmart.controller;

import com.localmart.dto.ApiResponse;
import com.localmart.dto.ProductDto;
import com.localmart.dto.ShopDto;
import com.localmart.dto.TrackingResponseDto;
import com.localmart.service.OrderService;
import com.localmart.service.ProductService;
import com.localmart.service.ShopService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicCatalogController {

    @Autowired
    private ShopService shopService;

    @Autowired
    private ProductService productService;

    @Autowired
    private OrderService orderService;

    @GetMapping("/shops")
    public ResponseEntity<ApiResponse<List<ShopDto>>> getAllShops() {
        List<ShopDto> shops = shopService.getAllShops();
        return ResponseEntity.ok(ApiResponse.success(shops));
    }

    @GetMapping("/shops/{id}")
    public ResponseEntity<ApiResponse<ShopDto>> getShopById(@PathVariable Long id) {
        ShopDto shop = shopService.getShopById(id);
        return ResponseEntity.ok(ApiResponse.success(shop));
    }

    @GetMapping("/shops/{shopId}/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getProductsByShop(@PathVariable Long shopId) {
        List<ProductDto> products = productService.getProductsByShop(shopId);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getProducts(@RequestParam(value = "q", required = false) String query) {
        List<ProductDto> products = productService.searchProducts(query);
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductById(@PathVariable Long id) {
        ProductDto product = productService.getProductById(id);
        return ResponseEntity.ok(ApiResponse.success(product));
    }

    @GetMapping("/order/track/{trackingId}")
    public ResponseEntity<ApiResponse<TrackingResponseDto>> trackOrder(@PathVariable String trackingId) {
        TrackingResponseDto tracking = orderService.trackOrderByTrackingId(trackingId);
        return ResponseEntity.ok(ApiResponse.success("Order status retrieved", tracking));
    }
}
