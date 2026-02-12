const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');

const MAX_CANCELLED_ORDERS = 5;

// @desc    Place new order
// @route   POST /api/orders
// @access  Private
exports.placeOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Check fraud prevention
        const user = await User.findById(req.user._id).session(session);
        if (user.cancelledOrders >= MAX_CANCELLED_ORDERS) {
            throw new Error('Account flagged: Too many cancelled orders. Contact support.');
        }

        const cart = await Cart.findOne({ user: req.user._id }).session(session);
        if (!cart || cart.items.length === 0) {
            throw new Error('Cart is empty');
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const item of cart.items) {
            const product = await Product.findById(item.product).session(session);

            if (!product) {
                throw new Error(`Product not found: ${item.product}`);
            }

            if (product.stock < item.quantity) {
                throw new Error(`Insufficient stock for ${product.name}`);
            }

            // Deduct stock
            product.stock -= item.quantity;
            await product.save({ session });

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
            });

            totalAmount += product.price * item.quantity;
        }

        const order = await Order.create([{
            user: req.user._id,
            items: orderItems,
            totalAmount: Math.round(totalAmount * 100) / 100,
            status: 'Pending',
            paymentStatus: 'Unpaid'
        }], { session });

        // Clear cart
        cart.items = [];
        await cart.save({ session });

        await session.commitTransaction();
        res.status(201).json(order[0]);
    } catch (error) {
        await session.abortTransaction();
        res.status(400).json({ message: error.message });
    } finally {
        session.endSession();
    }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');

        if (order) {
            // Allow admin or order owner
            if (req.user.role === 'admin' || order.user._id.toString() === req.user._id.toString()) {
                res.json(order);
            } else {
                res.status(403).json({ message: 'Not authorized' });
            }
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cancel order
// @route   PATCH /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const order = await Order.findById(req.params.id).session(session);

        if (!order) {
            throw new Error('Order not found');
        }

        if (order.user.toString() !== req.user._id.toString()) {
            throw new Error('Not authorized');
        }

        if (order.status === 'Cancelled' || order.status === 'Delivered') {
            throw new Error(`Cannot cancel order with status: ${order.status}`);
        }

        // Restore stock
        for (const item of order.items) {
            await Product.findByIdAndUpdate(
                item.product,
                { $inc: { stock: item.quantity } },
                { session }
            );
        }

        order.status = 'Cancelled';
        if (order.paymentStatus === 'Paid') {
            order.paymentStatus = 'Refunded';
        }
        await order.save({ session });

        // Increment cancellation count
        await User.findByIdAndUpdate(req.user._id, { $inc: { cancelledOrders: 1 } }, { session });

        await session.commitTransaction();
        res.json({ message: 'Order cancelled successfully' });
    } catch (error) {
        await session.abortTransaction();
        res.status(400).json({ message: error.message });
    } finally {
        session.endSession();
    }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);

        if (order) {
            order.status = status;
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders
// @route   GET /api/orders/all
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
