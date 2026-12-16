package com.localmart.service;

import com.localmart.config.JwtTokenProvider;
import com.localmart.dto.AuthRequest;
import com.localmart.dto.AuthResponse;
import com.localmart.dto.RegisterRequest;
import com.localmart.entity.Role;
import com.localmart.entity.Shop;
import com.localmart.entity.User;
import com.localmart.exception.BadRequestException;
import com.localmart.repository.ShopRepository;
import com.localmart.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.localmart.dto.GoogleAuthRequest;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AuthenticationManager authenticationManager;

    public AuthResponse login(AuthRequest request) {
        String cleanEmail = (request.getEmail() != null) ? request.getEmail().trim().toLowerCase() : "";
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(cleanEmail, request.getPassword())
            );
        } catch (Exception ex) {
            throw new BadCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmailIgnoreCase(cleanEmail)
                .orElseThrow(() -> new BadRequestException("User not found"));

        String token = tokenProvider.generateToken(user);
        Long shopId = null;

        if (user.getRole() == Role.SHOP_OWNER) {
            Optional<Shop> shop = shopRepository.findByOwner(user);
            if (shop.isPresent()) {
                shopId = shop.get().getId();
            }
        }

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .shopId(shopId)
                .build();
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String cleanEmail = (request.getEmail() != null) ? request.getEmail().trim().toLowerCase() : "";
        String cleanName = (request.getName() != null) ? request.getName().trim() : "LocalMart User";

        if (userRepository.existsByEmailIgnoreCase(cleanEmail)) {
            throw new BadRequestException("An account with this email already exists: " + cleanEmail);
        }

        User user = User.builder()
                .name(cleanName)
                .email(cleanEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .build();

        user = userRepository.save(user);

        Long shopId = null;
        if (request.getRole() == Role.SHOP_OWNER) {
            String shopName = (request.getShopName() != null && !request.getShopName().isBlank())
                    ? request.getShopName()
                    : request.getName() + "'s Local Shop";

            String address = (request.getShopAddress() != null && !request.getShopAddress().isBlank())
                    ? request.getShopAddress()
                    : "Main Market, Local City";

            String contact = (request.getShopContactNumber() != null && !request.getShopContactNumber().isBlank())
                    ? request.getShopContactNumber()
                    : "9876543210";

            Shop shop = Shop.builder()
                    .name(shopName)
                    .description(request.getShopDescription() != null ? request.getShopDescription() : "Your neighborhood store for daily essentials and quality goods.")
                    .owner(user)
                    .address(address)
                    .contactNumber(contact)
                    .build();

            shop = shopRepository.save(shop);
            shopId = shop.getId();
        }

        String token = tokenProvider.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .shopId(shopId)
                .build();
    }

    @Transactional
    public AuthResponse googleAuth(GoogleAuthRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        Optional<User> existingUser = userRepository.findByEmail(email);

        User user;
        Role chosenRole = request.getRole() != null ? request.getRole() : Role.CUSTOMER;

        if (existingUser.isPresent()) {
            user = existingUser.get();
        } else {
            String defaultName = (request.getName() != null && !request.getName().isBlank())
                    ? request.getName()
                    : email.split("@")[0];

            user = User.builder()
                    .name(defaultName)
                    .email(email)
                    .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .role(chosenRole)
                    .build();

            user = userRepository.save(user);

            if (chosenRole == Role.SHOP_OWNER) {
                String shopName = (request.getShopName() != null && !request.getShopName().isBlank())
                        ? request.getShopName()
                        : defaultName + "'s Shop";

                Shop shop = Shop.builder()
                        .name(shopName)
                        .description("Neighborhood store providing groceries, provisions, and daily essentials.")
                        .owner(user)
                        .address("Local City Center, Sector 1")
                        .contactNumber("9876543210")
                        .build();

                shopRepository.save(shop);
            }
        }

        Long shopId = null;
        if (user.getRole() == Role.SHOP_OWNER) {
            Optional<Shop> ownerShop = shopRepository.findByOwner(user);
            if (ownerShop.isPresent()) {
                shopId = ownerShop.get().getId();
            } else {
                Shop newShop = Shop.builder()
                        .name(user.getName() + "'s Shop")
                        .description("Neighborhood store providing groceries and daily essentials.")
                        .owner(user)
                        .address("Local City Center, Sector 1")
                        .contactNumber("9876543210")
                        .build();
                newShop = shopRepository.save(newShop);
                shopId = newShop.getId();
            }
        }

        String token = tokenProvider.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .shopId(shopId)
                .build();
    }
}
