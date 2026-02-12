const Order = require('../models/Order');

// @desc    Simulate payment
// @route   POST /api/payments/:orderId/pay
// @access  Private
exports.simulatePayment = async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId);

        if (order) {
            if (order.user.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized' });
            }
            if (order.status === 'Cancelled') {
                return res.status(400).json({ message: 'Cannot pay for cancelled order' });
            }

            order.paymentStatus = 'Paid';
            order.status = 'Pending'; // Confirming order
            const updatedOrder = await order.save();
            res.json({ message: 'Payment successful', order: updatedOrder });
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
