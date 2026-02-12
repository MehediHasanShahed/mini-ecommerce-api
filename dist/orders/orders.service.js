"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("./schemas/order.schema");
const cart_schema_1 = require("../cart/schemas/cart.schema");
const product_schema_1 = require("../products/schemas/product.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const MAX_CANCELLED_ORDERS = 5;
let OrdersService = class OrdersService {
    orderModel;
    cartModel;
    productModel;
    userModel;
    connection;
    constructor(orderModel, cartModel, productModel, userModel, connection) {
        this.orderModel = orderModel;
        this.cartModel = cartModel;
        this.productModel = productModel;
        this.userModel = userModel;
        this.connection = connection;
    }
    async placeOrder(userId) {
        const user = await this.userModel.findById(userId).exec();
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.cancelledOrders >= MAX_CANCELLED_ORDERS) {
            throw new common_1.ForbiddenException('Your account has been flagged due to excessive order cancellations. Please contact support.');
        }
        const cart = await this.cartModel.findOne({ userId }).exec();
        if (!cart || cart.items.length === 0) {
            throw new common_1.BadRequestException('Cart is empty. Add items before placing an order.');
        }
        const session = await this.connection.startSession();
        try {
            let order;
            await session.withTransaction(async () => {
                const orderItems = [];
                let totalAmount = 0;
                for (const cartItem of cart.items) {
                    const product = await this.productModel
                        .findById(cartItem.productId)
                        .session(session)
                        .exec();
                    if (!product) {
                        throw new common_1.NotFoundException(`Product with ID ${cartItem.productId} not found`);
                    }
                    if (product.stock < cartItem.quantity) {
                        throw new common_1.BadRequestException(`Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${cartItem.quantity}`);
                    }
                    orderItems.push({
                        productId: product._id,
                        name: product.name,
                        price: product.price,
                        quantity: cartItem.quantity,
                    });
                    totalAmount += product.price * cartItem.quantity;
                    await this.productModel
                        .findByIdAndUpdate(product._id, { $inc: { stock: -cartItem.quantity } }, { session })
                        .exec();
                }
                const [createdOrder] = await this.orderModel.create([
                    {
                        userId,
                        items: orderItems,
                        totalAmount: Math.round(totalAmount * 100) / 100,
                        status: order_schema_1.OrderStatus.PENDING,
                        paymentStatus: order_schema_1.PaymentStatus.UNPAID,
                    },
                ], { session });
                order = createdOrder;
                await this.cartModel
                    .findOneAndUpdate({ userId }, { items: [] }, { session })
                    .exec();
            });
            const result = await this.orderModel.findById(order._id).exec();
            if (!result) {
                throw new common_1.NotFoundException('Order creation failed');
            }
            return result;
        }
        finally {
            session.endSession();
        }
    }
    async getUserOrders(userId) {
        return this.orderModel
            .find({ userId })
            .sort({ createdAt: -1 })
            .exec();
    }
    async getOrderById(orderId, userId) {
        const order = await this.orderModel.findById(orderId).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order with ID ${orderId} not found`);
        }
        if (order.userId.toString() !== userId) {
            throw new common_1.ForbiddenException('You do not have access to this order');
        }
        return order;
    }
    async cancelOrder(orderId, userId) {
        const order = await this.orderModel.findById(orderId).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order with ID ${orderId} not found`);
        }
        if (order.userId.toString() !== userId) {
            throw new common_1.ForbiddenException('You do not have access to this order');
        }
        if (order.status === order_schema_1.OrderStatus.CANCELLED) {
            throw new common_1.BadRequestException('Order is already cancelled');
        }
        if (order.status === order_schema_1.OrderStatus.DELIVERED) {
            throw new common_1.BadRequestException('Cannot cancel a delivered order');
        }
        const session = await this.connection.startSession();
        try {
            await session.withTransaction(async () => {
                for (const item of order.items) {
                    await this.productModel
                        .findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } }, { session })
                        .exec();
                }
                order.status = order_schema_1.OrderStatus.CANCELLED;
                if (order.paymentStatus === order_schema_1.PaymentStatus.PAID) {
                    order.paymentStatus = order_schema_1.PaymentStatus.REFUNDED;
                }
                await order.save({ session });
                await this.userModel
                    .findByIdAndUpdate(userId, { $inc: { cancelledOrders: 1 } }, { session })
                    .exec();
            });
            const result = await this.orderModel.findById(orderId).exec();
            if (!result) {
                throw new common_1.NotFoundException('Order not found after cancellation');
            }
            return result;
        }
        finally {
            session.endSession();
        }
    }
    async getAllOrders() {
        return this.orderModel
            .find()
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .exec();
    }
    async updateOrderStatus(orderId, status) {
        const order = await this.orderModel.findById(orderId).exec();
        if (!order) {
            throw new common_1.NotFoundException(`Order with ID ${orderId} not found`);
        }
        if (order.status === order_schema_1.OrderStatus.CANCELLED) {
            throw new common_1.BadRequestException('Cannot update status of a cancelled order');
        }
        order.status = status;
        await order.save();
        return order;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(cart_schema_1.Cart.name)),
    __param(2, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(3, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(4, (0, mongoose_1.InjectConnection)()),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Connection])
], OrdersService);
//# sourceMappingURL=orders.service.js.map