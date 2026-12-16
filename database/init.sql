-- ==========================================================
-- LocalMart E-Commerce Platform Database Schema
-- Database: MySQL 8.0+
-- ==========================================================

CREATE DATABASE IF NOT EXISTS local_ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE local_ecommerce_db;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER', 'SHOP_OWNER') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. SHOPS TABLE
CREATE TABLE IF NOT EXISTS shops (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id BIGINT NOT NULL,
    address VARCHAR(500) NOT NULL,
    contact_number VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_shops_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_shop_owner (owner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DOUBLE NOT NULL,
    description TEXT,
    image_url VARCHAR(1000),
    shop_id BIGINT NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_shop FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    INDEX idx_product_shop (shop_id),
    INDEX idx_product_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    shop_id BIGINT NOT NULL,
    total_amount DOUBLE NOT NULL,
    status ENUM('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED') NOT NULL DEFAULT 'PENDING',
    tracking_id VARCHAR(50) NOT NULL UNIQUE,
    delivery_address TEXT,
    customer_phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_orders_shop FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE RESTRICT,
    INDEX idx_orders_customer (customer_id),
    INDEX idx_orders_shop (shop_id),
    INDEX idx_orders_tracking (tracking_id),
    INDEX idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. ORDER_ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    price_at_purchase DOUBLE NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order_items_order (order_id),
    INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL UNIQUE,
    razorpay_payment_id VARCHAR(255),
    razorpay_order_id VARCHAR(255) NOT NULL,
    amount DOUBLE NOT NULL,
    status ENUM('PENDING', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(50) DEFAULT 'UPI',
    razorpay_signature VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_payments_order (order_id),
    INDEX idx_payments_razorpay_order (razorpay_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- SEED INITIAL MOCK DATA
-- Default BCrypt password for all seed accounts: "password123"
-- Hash: $2a$10$w4r2vN39s3P2LwR9uB7ZeuT3Ghyb3c10hP4qP97Y3X4c.r6Zl2fGy
-- ==========================================================

INSERT INTO users (id, name, email, password, role, created_at) VALUES
(1, 'Rahul Sharma', 'customer@localmart.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'CUSTOMER', NOW()),
(2, 'Ramesh Sharma', 'sharma.kirana@localmart.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'SHOP_OWNER', NOW()),
(3, 'Vikram Gupta', 'gupta.electronics@localmart.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'SHOP_OWNER', NOW()),
(4, 'Pooja Nair', 'fresh.bakery@localmart.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'SHOP_OWNER', NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO shops (id, name, description, owner_id, address, contact_number, created_at) VALUES
(1, 'Sharma Super Kirana & Daily Needs', 'Your friendly neighborhood grocery store providing fresh grains, pulses, dairy, and household essentials with fast 30-min doorstep delivery.', 2, 'Shop #12, Sector 4 Central Market, Near Old Water Tank', '9876543210', NOW()),
(2, 'Gupta Local Electronics & Gadgets', 'Trusted electronics store offering genuine smartphone accessories, high-speed cables, power banks, and audio gear.', 3, 'Shop #45, Main Shopping Complex, Opp. Metro Pillar 88', '9812345678', NOW()),
(3, 'Annapurna Fresh Bakery & Sweets', 'Freshly baked artisanal breads, pure desi ghee sweets, hot puffs, and celebration cakes made fresh every morning.', 4, 'Plot 7, Lake View Road, Near Community Hall', '9945671230', NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO products (id, name, price, description, image_url, shop_id, stock_quantity, created_at) VALUES
(1, 'Aashirvaad Shudh Chakki Atta (10 kg)', 420.00, '100% whole wheat flour, fiber-rich, perfectly milled for soft rotis.', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80', 1, 45, NOW()),
(2, 'Daawat Rozana Super Basmati Rice (5 kg)', 385.00, 'Long grain fragrant basmati rice ideal for everyday cooking and biryani.', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80', 1, 30, NOW()),
(3, 'Fortune Sunlite Refined Sunflower Oil (1 Litre)', 135.00, 'Light and healthy cooking oil enriched with vitamins A & D.', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80', 1, 60, NOW()),
(4, 'Tata Salt Vacuum Evaporated Iodized Salt (1 kg)', 28.00, 'Desh ka namak with guaranteed purity and adequate iodine.', 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=600&q=80', 1, 120, NOW()),
(5, 'boAt BassHeads 100 Wired Earphones with Mic', 399.00, 'Super extra bass, 10mm dynamic drivers, tangle-free cable, Hawk-inspired design.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', 2, 35, NOW()),
(6, 'Mi 10000mAh Power Bank 3i (18W Fast Charging)', 1199.00, 'Dual input with Type-C and Micro USB, dual output, metallic aluminum casing.', 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=600&q=80', 2, 18, NOW()),
(7, 'Fresh Whole Wheat Multigrain Bread (400g)', 55.00, 'Handmade loaf baked fresh at 6 AM daily with seeds and high fiber.', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80', 3, 20, NOW()),
(8, 'Pure Kaju Katli Diamond Cut (250g Box)', 320.00, 'Premium Goan cashews crafted with silver vark and subtle cardamom notes.', 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=600&q=80', 3, 15, NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);
