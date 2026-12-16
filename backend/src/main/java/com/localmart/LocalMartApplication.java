package com.localmart;

import com.localmart.entity.*;
import com.localmart.repository.ProductRepository;
import com.localmart.repository.ShopRepository;
import com.localmart.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Arrays;
import java.util.List;

@SpringBootApplication
public class LocalMartApplication {

    private static final Logger log = LoggerFactory.getLogger(LocalMartApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(LocalMartApplication.class, args);
    }

    /**
     * Seeds initial production demo data for immediate testing and verification
     */
    @Bean
    public CommandLineRunner seedDatabase(UserRepository userRepository,
                                         ShopRepository shopRepository,
                                         ProductRepository productRepository,
                                         PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() > 0) {
                log.info("Database already initialized with data. Skipping initial seeding.");
                return;
            }

            log.info("Seeding initial local shops, products, and user accounts for LocalMart...");

            String defaultPassword = passwordEncoder.encode("password123");

            // 1. Seed Customer
            User customer = User.builder()
                    .name("Rahul Sharma")
                    .email("customer@localmart.com")
                    .password(defaultPassword)
                    .role(Role.CUSTOMER)
                    .build();
            userRepository.save(customer);

            // 2. Seed Shop Owner 1 - Kirana Store
            User owner1 = User.builder()
                    .name("Ramesh Sharma")
                    .email("sharma.kirana@localmart.com")
                    .password(defaultPassword)
                    .role(Role.SHOP_OWNER)
                    .build();
            userRepository.save(owner1);

            Shop shop1 = Shop.builder()
                    .name("Sharma Super Kirana & Daily Needs")
                    .description("Your friendly neighborhood grocery store providing fresh grains, pulses, dairy, and household essentials with fast 30-min doorstep delivery.")
                    .owner(owner1)
                    .address("Shop #12, Sector 4 Central Market, Near Old Water Tank")
                    .contactNumber("9876543210")
                    .build();
            shopRepository.save(shop1);

            List<Product> shop1Products = Arrays.asList(
                    Product.builder()
                            .name("Aashirvaad Shudh Chakki Atta (10 kg)")
                            .price(420.0)
                            .description("100% whole wheat flour, fiber-rich, perfectly milled for soft rotis.")
                            .imageUrl("https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80")
                            .shop(shop1)
                            .stockQuantity(45)
                            .build(),
                    Product.builder()
                            .name("Daawat Rozana Super Basmati Rice (5 kg)")
                            .price(385.0)
                            .description("Long grain fragrant basmati rice ideal for everyday cooking and biryani.")
                            .imageUrl("https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80")
                            .shop(shop1)
                            .stockQuantity(30)
                            .build(),
                    Product.builder()
                            .name("Fortune Sunlite Refined Sunflower Oil (1 Litre Pouch)")
                            .price(135.0)
                            .description("Light and healthy cooking oil enriched with vitamins A & D.")
                            .imageUrl("https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80")
                            .shop(shop1)
                            .stockQuantity(60)
                            .build(),
                    Product.builder()
                            .name("Tata Salt Vacuum Evaporated Iodized Salt (1 kg)")
                            .price(28.0)
                            .description("Desh ka namak with guaranteed purity and adequate iodine.")
                            .imageUrl("https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=600&q=80")
                            .shop(shop1)
                            .stockQuantity(120)
                            .build(),
                    Product.builder()
                            .name("Amul Pure Ghee Carton (1 Litre)")
                            .price(590.0)
                            .description("Aromatic pure cow & buffalo milk ghee crafted with traditional slow churning.")
                            .imageUrl("https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&q=80")
                            .shop(shop1)
                            .stockQuantity(25)
                            .build()
            );
            productRepository.saveAll(shop1Products);

            // 3. Seed Shop Owner 2 - Electronics
            User owner2 = User.builder()
                    .name("Vikram Gupta")
                    .email("gupta.electronics@localmart.com")
                    .password(defaultPassword)
                    .role(Role.SHOP_OWNER)
                    .build();
            userRepository.save(owner2);

            Shop shop2 = Shop.builder()
                    .name("Gupta Local Electronics & Gadgets")
                    .description("Trusted electronics store offering genuine smartphone accessories, high-speed cables, power banks, and audio gear.")
                    .owner(owner2)
                    .address("Shop #45, Main Shopping Complex, Opp. Metro Pillar 88")
                    .contactNumber("9812345678")
                    .build();
            shopRepository.save(shop2);

            List<Product> shop2Products = Arrays.asList(
                    Product.builder()
                            .name("boAt BassHeads 100 Wired Earphones with Mic")
                            .price(399.0)
                            .description("Super extra bass, 10mm dynamic drivers, tangle-free cable, Hawk-inspired design.")
                            .imageUrl("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80")
                            .shop(shop2)
                            .stockQuantity(35)
                            .build(),
                    Product.builder()
                            .name("Ambrane 65W Fast Charging Braided Type-C Cable (1.5m)")
                            .price(249.0)
                            .description("Ultra-durable nylon braided fast data sync and quick charging cable.")
                            .imageUrl("https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80")
                            .shop(shop2)
                            .stockQuantity(50)
                            .build(),
                    Product.builder()
                            .name("Mi 10000mAh Power Bank 3i (18W Fast Charging)")
                            .price(1199.0)
                            .description("Dual input with Type-C and Micro USB, dual output, metallic aluminum casing.")
                            .imageUrl("https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=600&q=80")
                            .shop(shop2)
                            .stockQuantity(18)
                            .build(),
                    Product.builder()
                            .name("Syska 12W B22 Cool Day Light LED Bulb (Pack of 2)")
                            .price(199.0)
                            .description("Energy saving 90% power cut, surge protection, 6500K bright white glow.")
                            .imageUrl("https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=600&q=80")
                            .shop(shop2)
                            .stockQuantity(40)
                            .build()
            );
            productRepository.saveAll(shop2Products);

            // 4. Seed Shop Owner 3 - Bakery
            User owner3 = User.builder()
                    .name("Pooja Nair")
                    .email("fresh.bakery@localmart.com")
                    .password(defaultPassword)
                    .role(Role.SHOP_OWNER)
                    .build();
            userRepository.save(owner3);

            Shop shop3 = Shop.builder()
                    .name("Annapurna Fresh Bakery & Sweets")
                    .description("Freshly baked artisanal breads, pure desi ghee sweets, hot puffs, and celebration cakes made fresh every morning.")
                    .owner(owner3)
                    .address("Plot 7, Lake View Road, Near Community Hall")
                    .contactNumber("9945671230")
                    .build();
            shopRepository.save(shop3);

            List<Product> shop3Products = Arrays.asList(
                    Product.builder()
                            .name("Fresh Whole Wheat Multigrain Bread (400g)")
                            .price(55.0)
                            .description("Handmade loaf baked fresh at 6 AM daily with seeds and high fiber.")
                            .imageUrl("https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80")
                            .shop(shop3)
                            .stockQuantity(20)
                            .build(),
                    Product.builder()
                            .name("Pure Kaju Katli Diamond Cut (250g Box)")
                            .price(320.0)
                            .description("Premium Goan cashews crafted with silver vark and subtle cardamom notes.")
                            .imageUrl("https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=600&q=80")
                            .shop(shop3)
                            .stockQuantity(15)
                            .build(),
                    Product.builder()
                            .name("Dutch Chocolate Truffle Pastry (2 Pieces)")
                            .price(160.0)
                            .description("Rich dark Belgian chocolate ganache layered with moist sponge cake.")
                            .imageUrl("https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80")
                            .shop(shop3)
                            .stockQuantity(25)
                            .build()
            );
            productRepository.saveAll(shop3Products);

            log.info("LocalMart demo data successfully seeded! Customer: customer@localmart.com, Shop Owners: sharma.kirana@localmart.com, gupta.electronics@localmart.com (password: password123)");
        };
    }
}
