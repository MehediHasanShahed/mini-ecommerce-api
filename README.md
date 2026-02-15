# 🛒 Mini E-Commerce API (Express.js)

A RESTful backend API for a mini e-commerce platform built with **Express.js**, **MongoDB** (Mongoose), and **JWT** authentication.

## 🌐 Live API

> **Base URL:** `https://mini-ecommerce-api-<your-vercel-username>.vercel.app`
>
> Hit `GET /` to see all available endpoints. Use **Postman** or any REST client to test.

## 🚀 Tech Stack

| Layer              | Technology                   |
| ------------------ | ---------------------------- |
| **Runtime**        | Node.js                      |
| **Framework**      | Express.js                   |
| **Database**       | MongoDB Atlas (Mongoose ODM) |
| **Authentication** | JWT + bcryptjs               |
| **Validation**     | express-validator            |

## 📦 Setup Instructions

### Prerequisites

- Node.js v18+ and npm
- MongoDB Atlas cluster (connection string provided in `.env`)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd mini-ecommerce-api

# Install dependencies
npm install

# Start in development mode
npm run dev

# Start in production mode
npm start
```

### Environment Variables (`.env`)

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mini-ecommerce
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
PORT=3000
```

## Database Schema (ER Diagram)

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o| CART : has
    CART ||--|{ CART_ITEM : contains
    CART_ITEM }o--|| PRODUCT : references
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER_ITEM }o--|| PRODUCT : references

    USER {
        ObjectId _id
        string name
        string email
        string password
        enum role "admin | user"
        int cancelledOrders
    }
    PRODUCT {
        ObjectId _id
        string name
        string description
        number price
        int stock
        string category
    }
    CART {
        ObjectId _id
        ObjectId user
    }
    CART_ITEM {
        ObjectId product
        int quantity
    }
    ORDER {
        ObjectId _id
        ObjectId user
        number totalAmount
        enum status "Pending | Shipped | Delivered | Cancelled"
        enum paymentStatus "Unpaid | Paid | Refunded"
        Date createdAt
    }
    ORDER_ITEM {
        ObjectId product
        string name
        number price
        int quantity
    }
```

## 🏗️ Key Architectural Decisions

1.  **Layered Architecture**: Code is organized into `controllers` (logic), `models` (data), and `routes` (endpoints) for maintainability.
2.  **Transactional Integrity**: Order placement uses **MongoDB Transactions** (via Mongoose Sessions) to ensure that stock deduction, order creation, and cart clearing happen atomically. If any step fails, the entire operation rolls back.
3.  **Authentication & Authorization**:
    - **JWT** is used for stateless authentication.
    - **Middleware** (`protect`, `authorize`) handles role-based access control (RBAC), securing admin-only routes.
4.  **Backend Validation**: All critical logic (e.g., calculating order totals, checking stock availability) is performed on the server to prevent client-side manipulation.
5.  **Fraud Prevention**: Users are flagged and prevented from ordering if they cancel more than 5 orders.

## 📝 Assumptions Made

1.  **Currency**: All prices are in a single currency (e.g., USD). No currency conversion is implemented.
2.  **Stock Reservation**: Stock is deducted immediately upon order placement, not when added to cart. Items in the cart are not reserved.
3.  **Payment**: The payment endpoint is a simulation. It marks the order as 'Paid' without integrating a real payment gateway (Stripe/PayPal).
4.  **Environment**: The application assumes a MongoDB Atlas (Replica Set) environment, which is required for transactions. Standalone MongoDB instances do not support transactions.

## �🔗 API Endpoints

### 🔐 Authentication

| Method | Endpoint             | Description             | Auth |
| ------ | -------------------- | ----------------------- | ---- |
| POST   | `/api/auth/register` | Register a new user     | No   |
| POST   | `/api/auth/login`    | Login and get JWT token | No   |

### 📦 Products

| Method | Endpoint            | Description                                            | Auth  |
| ------ | ------------------- | ------------------------------------------------------ | ----- |
| GET    | `/api/products`     | List all products (optional `?search=` & `?category=`) | No    |
| GET    | `/api/products/:id` | Get single product                                     | No    |
| POST   | `/api/products`     | Create a product                                       | Admin |
| PATCH  | `/api/products/:id` | Update a product                                       | Admin |
| DELETE | `/api/products/:id` | Delete a product                                       | Admin |

### 🛒 Cart (Customer Only)

| Method | Endpoint               | Description           | Auth     |
| ------ | ---------------------- | --------------------- | -------- |
| GET    | `/api/cart`            | Get user's cart       | Customer |
| POST   | `/api/cart`            | Add item to cart      | Customer |
| PUT    | `/api/cart/:productId` | Update item quantity  | Customer |
| DELETE | `/api/cart/:productId` | Remove item from cart | Customer |

### 📋 Orders

| Method | Endpoint                 | Description           | Auth     |
| ------ | ------------------------ | --------------------- | -------- |
| POST   | `/api/orders`            | Place order from cart | Customer |
| GET    | `/api/orders`            | Get user's orders     | Customer |
| GET    | `/api/orders/:id`        | Get single order      | Customer |
| PATCH  | `/api/orders/:id/cancel` | Cancel an order       | Customer |
| GET    | `/api/orders/all`        | List all orders       | Admin    |
| PATCH  | `/api/orders/:id/status` | Update order status   | Admin    |

### 💳 Payments (Customer Only)

| Method | Endpoint                     | Description      | Auth     |
| ------ | ---------------------------- | ---------------- | -------- |
| POST   | `/api/payments/:orderId/pay` | Simulate payment | Customer |

## 🚀 Deployment (Vercel)

### Steps

1. **Install Vercel CLI** (optional): `npm i -g vercel`
2. **Push to GitHub** and import the repo on [vercel.com](https://vercel.com)
3. **Set Environment Variables** in Vercel Dashboard → Settings → Environment Variables:

   | Variable         | Value                                |
   | ---------------- | ------------------------------------ |
   | `MONGODB_URI`    | Your MongoDB Atlas connection string |
   | `JWT_SECRET`     | Your JWT signing secret              |
   | `JWT_EXPIRES_IN` | Token expiry duration (e.g. `7d`)    |

4. **Deploy** — Vercel auto-deploys on every push to `main`

### Architecture

The API runs as a **single Vercel Serverless Function** (`api/index.js`) that wraps the entire Express application. All requests are routed to this function via `vercel.json`.
