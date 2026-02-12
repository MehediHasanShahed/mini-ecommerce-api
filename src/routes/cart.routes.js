const express = require('express');
const { getCart, addItemToCart, updateCartItem, removeItemFromCart } = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
    .get(protect, getCart)
    .post(protect, addItemToCart);

router.route('/:productId')
    .put(protect, updateCartItem)
    .delete(protect, removeItemFromCart);

module.exports = router;
