const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');
const paymentRoutes = require('./routes/payment.routes');

// Initialize app
const app = express();

// Connect Database
connectDB();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check / API info
app.get('/', (req, res) => {
    res.json({
        message: '🛒 Mini E-Commerce API is running!',
        version: '1.0.0',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
            },
            products: {
                list: 'GET /api/products',
                detail: 'GET /api/products/:id',
                create: 'POST /api/products (Admin)',
                update: 'PATCH /api/products/:id (Admin)',
                delete: 'DELETE /api/products/:id (Admin)',
            },
            cart: {
                get: 'GET /api/cart',
                add: 'POST /api/cart',
                update: 'PUT /api/cart/:productId',
                remove: 'DELETE /api/cart/:productId',
            },
            orders: {
                place: 'POST /api/orders',
                list: 'GET /api/orders',
                detail: 'GET /api/orders/:id',
                cancel: 'PATCH /api/orders/:id/cancel',
                allOrders: 'GET /api/orders/all (Admin)',
                updateStatus: 'PATCH /api/orders/:id/status (Admin)',
            },
            payments: {
                pay: 'POST /api/payments/:orderId/pay',
            },
        },
    });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({ message: 'Endpoint not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

module.exports = app;
