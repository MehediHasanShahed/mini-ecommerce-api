# 🛒 Mini E-Commerce API (Express.js)

A RESTful backend API for a mini e-commerce platform built with **Express.js**, **MongoDB** (Mongoose), and **JWT** authentication.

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

## 🔗 API Endpoints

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

## 🧪 cURL Examples

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"password123"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Get Products

```bash
curl http://localhost:3000/api/products
```
