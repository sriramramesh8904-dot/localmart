# 🏪 LocalMart - Local E-Commerce Platform for Neighborhood Stores

> A production-ready, full-stack hyperlocal e-commerce platform (similar to Flipkart) tailored for local shop owners and neighborhood customers, powered by **Spring Boot 3.x, MySQL, Spring Security (JWT), Razorpay UPI Java SDK, Cloudinary, React 18 (Vite), and Tailwind CSS**.

---

## 📑 Table of Contents
1. [Architecture & Tech Stack](#-architecture--tech-stack)
2. [Database Schema & ER Model](#-database-schema--er-model)
3. [Key Capabilities & Role Permissions](#-key-capabilities--role-permissions)
4. [Quick Start Guide](#-quick-start-guide)
   - [Option A: Docker Compose (All-in-One)](#option-a-docker-compose-all-in-one)
   - [Option B: Local Development (Spring Boot + Vite)](#option-b-local-development-spring-boot--vite)
5. [Default Demo Credentials](#-default-demo-credentials)
6. [UPI Payment (Razorpay) & Signature Verification](#-upi-payment-razorpay--signature-verification)
7. [Cloudinary Image Upload Service](#-cloudinary-image-upload-service)
8. [Unique Order Tracking Pipeline (`ORD-XXXXXX`)](#-unique-order-tracking-pipeline-ord-xxxxxx)
9. [Complete REST API Reference](#-complete-rest-api-reference)

---

## 🏛 Architecture & Tech Stack

### Backend
* **Language & Framework:** Java 17+, Spring Boot 3.2.5
* **Security & Auth:** Spring Security 6 with stateless JWT (`io.jsonwebtoken:jjwt:0.11.5`)
* **Persistence:** Spring Data JPA / Hibernate 6
* **Database:** MySQL 8.0+ (with optional H2 in-memory dev profile)
* **Payment Gateway:** Razorpay Java SDK (`com.razorpay:razorpay-java:1.4.6`) with HMAC-SHA256 signature verification
* **Media Storage:** Cloudinary Java SDK (`cloudinary-http44:1.36.0`) with local static fallback
* **Utilities:** Lombok, Jakarta Validation (`spring-boot-starter-validation`)

### Frontend
* **Core:** React 18 (Vite build toolchain)
* **Styling:** Tailwind CSS (Flipkart color scheme: Blue `#2874f0`, Yellow `#ff9f00`, Orange `#fb641b`)
* **Routing:** React Router DOM v6
* **HTTP Client:** Axios (with request & response token interceptors)
* **Icons:** Lucide React
* **Payment Integration:** Razorpay Web Checkout SDK (`checkout.razorpay.com/v1/checkout.js`) with high-fidelity UPI modal fallback

---

## 🗄 Database Schema & ER Model

```mermaid
erDiagram
    USER ||--o{ ORDER : "places"
    USER ||--o| SHOP : "owns"
    SHOP ||--o{ PRODUCT : "stocks"
    SHOP ||--o{ ORDER : "fulfills"
    ORDER ||--|{ ORDER_ITEM : "contains"
    PRODUCT ||--o{ ORDER_ITEM : "ordered_in"
    ORDER ||--|| PAYMENT : "has"

    USER {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        enum role "CUSTOMER, SHOP_OWNER"
        timestamp created_at
    }

    SHOP {
        bigint id PK
        varchar name
        text description
        bigint owner_id FK
        varchar address
        varchar contact_number
        timestamp created_at
    }

    PRODUCT {
        bigint id PK
        varchar name
        double price
        text description
        varchar image_url
        bigint shop_id FK
        int stock_quantity
        timestamp created_at
    }

    ORDER {
        bigint id PK
        bigint customer_id FK
        bigint shop_id FK
        double total_amount
        enum status "PENDING, CONFIRMED, SHIPPED, DELIVERED"
        varchar tracking_id UK "e.g. ORD-12345"
        text delivery_address
        varchar customer_phone
        timestamp created_at
    }

    ORDER_ITEM {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        int quantity
        double price_at_purchase
    }

    PAYMENT {
        bigint id PK
        bigint order_id FK,UK
        varchar razorpay_order_id
        varchar razorpay_payment_id
        double amount
        enum status "PENDING, SUCCESS, FAILED"
        varchar payment_method "UPI"
        varchar razorpay_signature
        timestamp created_at
    }
```

---

## 👥 Key Capabilities & Role Permissions

| Capability | CUSTOMER | SHOP_OWNER | Public |
| :--- | :---: | :---: | :---: |
| Browse local shops & directory | ✅ | ✅ | ✅ |
| Search products across neighborhood | ✅ | ✅ | ✅ |
| Track order live with `ORD-XXXXXX` | ✅ | ✅ | ✅ |
| Shopping Cart & 30-min checkout | ✅ | ❌ | ❌ |
| Pay with UPI / Razorpay | ✅ | ❌ | ❌ |
| View Customer Order History | ✅ | ❌ | ❌ |
| Manage Shop Profile (Name, Address, Phone) | ❌ | ✅ | ❌ |
| Add/Edit/Delete Products with Cloudinary upload | ❌ | ✅ | ❌ |
| Manage stock levels & price notes | ❌ | ✅ | ❌ |
| View incoming orders for shop | ❌ | ✅ | ❌ |
| Update Order Status (`CONFIRMED` &rarr; `SHIPPED` &rarr; `DELIVERED`) | ❌ | ✅ | ❌ |

---

## 🚀 Quick Start Guide

### Option A: Docker Compose (All-in-One)
To launch MySQL 8, Spring Boot Backend, and React Frontend in isolated containers with automated database seeding:

```bash
cd local-mart
docker-compose up --build
```
* **Frontend App:** `http://localhost:5173`
* **Backend API:** `http://localhost:8080/api`
* **MySQL:** `localhost:3306`

---

### Option B: Local Development (Spring Boot + Vite)

#### 1. Backend Setup
Make sure you have **Java 17+** and **Maven** installed.

Configure MySQL (or run with zero-setup H2 database):
* Default MySQL credentials in `application.properties`:
  ```properties
  spring.datasource.url=jdbc:mysql://localhost:3306/local_ecommerce_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
  spring.datasource.username=root
  spring.datasource.password=root
  ```
* **To run with MySQL:**
  ```bash
  cd backend
  mvn clean spring-boot:run
  ```
* **To run with embedded in-memory H2 (Zero MySQL setup needed):**
  ```bash
  cd backend
  mvn clean spring-boot:run -Dspring-boot.run.profiles=h2
  ```
  *(H2 Console available at `http://localhost:8080/h2-console` with JDBC URL `jdbc:h2:mem:localmartdb`)*

#### 2. Frontend Setup
Make sure you have **Node.js 18+** installed.

```bash
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🔑 Default Demo Credentials

The platform automatically seeds full stores, items, and accounts on startup:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@localmart.com` | `password123` | Rahul Sharma (Neighborhood Buyer) |
| **Shop Owner 1** | `sharma.kirana@localmart.com` | `password123` | Sharma Super Kirana & Daily Needs |
| **Shop Owner 2** | `gupta.electronics@localmart.com` | `password123` | Gupta Local Electronics & Gadgets |
| **Shop Owner 3** | `fresh.bakery@localmart.com` | `password123` | Annapurna Fresh Bakery & Sweets |

*(Quick 1-click login buttons are also provided on the Login page for instant testing)*

---

## 💳 UPI Payment (Razorpay) & Signature Verification

1. When a customer clicks **Proceed to UPI Checkout**:
   * Frontend invokes `POST /api/customer/checkout` with delivery address, phone, and items.
   * `OrderService` validates product stock and shop affinity, creates `Order` (status: `PENDING`), and calls `PaymentService.createRazorpayOrder(order)`.
   * Backend returns `razorpayOrderId`, `amount` (in paise), and `razorpayKeyId`.
2. Frontend opens **Razorpay Web Checkout**:
   * Razorpay modal presents UPI Apps (Google Pay, PhonePe, Paytm, BHIM).
   * Upon successful transaction, Razorpay returns `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`.
3. Signature Verification & Confirmation:
   * Frontend posts verification payload to `POST /api/customer/payment/verify`.
   * `PaymentService` verifies the HMAC-SHA256 signature against `razorpay.key-secret`.
   * On validation, the order status changes to `CONFIRMED`, inventory is decremented, and the unique `trackingId` (e.g. `ORD-739104`) is locked.

---

## ☁️ Cloudinary Image Upload Service

`CloudinaryService.java` is integrated into the product creation and update flows:
* Accepts `MultipartFile` uploaded by the shop owner.
* When real credentials are configured in `application.properties`:
  ```properties
  cloudinary.cloud-name=your_cloud_name
  cloudinary.api-key=your_api_key
  cloudinary.api-secret=your_api_secret
  ```
  It uploads the image to the `localmart/products` folder in Cloudinary and returns the secure CDN URL.
* If credentials are placeholders or offline, it safely saves to local `./uploads` served via Spring Web MVC, preventing crashes.

---

## 📦 Unique Order Tracking Pipeline (`ORD-XXXXXX`)

Every order receives a unique, collision-proof tracking ID (format: `ORD-` + random 6 digits e.g. `ORD-849201`).

Any customer or shop owner can track an order without needing to log in via:
```
GET /api/public/order/track/{trackingId}
```
Or via the interactive visual timeline UI on the frontend at:
```
http://localhost:5173/track?id=ORD-849201
```

### Visual Pipeline Stages:
1. **Order Placed**: UPI payment verified & order recorded.
2. **Shop Packed**: Verified and packed by local merchant (`CONFIRMED`).
3. **Out for Delivery**: Local shop assistant or delivery partner dispatched (`SHIPPED`).
4. **Delivered**: Reached doorstep and handed over (`DELIVERED`).

---

## 📡 Complete REST API Reference

### 1. Authentication (`/api/public/auth/**`)
* `POST /api/public/auth/register` - Register customer or shop owner (with shop details)
* `POST /api/public/auth/login` - Authenticate with email and password, receives JWT
* `GET /api/public/auth/me` - Get profile of authenticated user

### 2. Public Catalog & Tracking (`/api/public/**`)
* `GET /api/public/shops` - List all neighborhood shops
* `GET /api/public/shops/{id}` - Get shop details and contact info
* `GET /api/public/shops/{shopId}/products` - List products in a shop
* `GET /api/public/products` - List all products or search by `?q=...`
* `GET /api/public/products/{id}` - Get product details
* `GET /api/public/order/track/{trackingId}` - Track order status by `ORD-XXXXXX`

### 3. Customer Operations (`/api/customer/**` - Requires `ROLE_CUSTOMER`)
* `POST /api/customer/checkout` - Initiate checkout, generate Razorpay Order
* `POST /api/customer/payment/verify` - Verify UPI signature and confirm order
* `GET /api/customer/orders` - View past orders placed by customer

### 4. Shop Owner Operations (`/api/owner/**` - Requires `ROLE_SHOP_OWNER`)
* `GET /api/owner/shop` - Get owner's shop profile
* `PUT /api/owner/shop` - Update shop name, address, description, phone
* `GET /api/owner/products` - List shop's products
* `POST /api/owner/products` - Add product with image upload (Multipart / Cloudinary)
* `PUT /api/owner/products/{id}` - Edit product details and stock
* `DELETE /api/owner/products/{id}` - Delete product
* `GET /api/owner/orders` - List incoming shop orders (filter by `?status=...`)
* `PATCH /api/owner/orders/{orderId}/status` - Update order status (`CONFIRMED`, `SHIPPED`, `DELIVERED`)
