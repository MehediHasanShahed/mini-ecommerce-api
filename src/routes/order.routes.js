const express = require('express');
const { placeOrder, getMyOrders, getOrderById, cancelOrder, updateOrderStatus, getAllOrders } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
    .post(protect, placeOrder)
    .get(protect, getMyOrders);

router.route('/all')
    .get(protect, authorize('admin'), getAllOrders);

router.route('/:id')
    .get(protect, getOrderById);

router.route('/:id/cancel')
    .patch(protect, cancelOrder);

router.route('/:id/status')
    .patch(protect, authorize('admin'), updateOrderStatus);

module.exports = router;
