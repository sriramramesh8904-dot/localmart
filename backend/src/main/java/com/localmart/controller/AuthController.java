package com.localmart.controller;

import com.localmart.dto.ApiResponse;
import com.localmart.dto.AuthRequest;
import com.localmart.dto.AuthResponse;
import com.localmart.dto.GoogleAuthRequest;
import com.localmart.dto.RegisterRequest;
import com.localmart.entity.Role;
import com.localmart.entity.Shop;
import com.localmart.entity.User;
import com.localmart.repository.ShopRepository;
import com.localmart.service.AuthService;
import com.localmart.service.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

@RestController
@RequestMapping("/api/public/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private ShopRepository shopRepository;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(ApiResponse.success("User registered successfully", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/google")
    public ResponseEntity<ApiResponse<AuthResponse>> googleLogin(@Valid @RequestBody GoogleAuthRequest request) {
        AuthResponse response = authService.googleAuth(request);
        return ResponseEntity.ok(ApiResponse.success("Google authentication successful", response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthResponse>> getCurrentUser(@AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Not authenticated"));
        }
        User user = userDetails.getUser();
        Long shopId = null;
        if (user.getRole() == Role.SHOP_OWNER) {
            Optional<Shop> shop = shopRepository.findByOwner(user);
            if (shop.isPresent()) {
                shopId = shop.get().getId();
            }
        }

        AuthResponse response = AuthResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .shopId(shopId)
                .build();
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
