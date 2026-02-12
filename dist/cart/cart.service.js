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
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const cart_schema_1 = require("./schemas/cart.schema");
const product_schema_1 = require("../products/schemas/product.schema");
let CartService = class CartService {
    cartModel;
    productModel;
    constructor(cartModel, productModel) {
        this.cartModel = cartModel;
        this.productModel = productModel;
    }
    async getCart(userId) {
        let cart = await this.cartModel.findOne({ userId }).populate('items.productId').exec();
        if (!cart) {
            cart = await this.cartModel.create({ userId, items: [] });
        }
        return cart;
    }
    async addItem(userId, addToCartDto) {
        const product = await this.productModel.findById(addToCartDto.productId).exec();
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        if (product.stock < addToCartDto.quantity) {
            throw new common_1.BadRequestException(`Insufficient stock. Available: ${product.stock}, Requested: ${addToCartDto.quantity}`);
        }
        let cart = await this.cartModel.findOne({ userId }).exec();
        if (!cart) {
            cart = new this.cartModel({ userId, items: [] });
        }
        const existingItemIndex = cart.items.findIndex((item) => item.productId.toString() === addToCartDto.productId);
        if (existingItemIndex > -1) {
            const newQuantity = cart.items[existingItemIndex].quantity + addToCartDto.quantity;
            if (newQuantity > product.stock) {
                throw new common_1.BadRequestException(`Insufficient stock. Available: ${product.stock}, Total requested: ${newQuantity}`);
            }
            cart.items[existingItemIndex].quantity = newQuantity;
        }
        else {
            cart.items.push({
                productId: new mongoose_2.Types.ObjectId(addToCartDto.productId),
                quantity: addToCartDto.quantity,
            });
        }
        await cart.save();
        return this.getCart(userId);
    }
    async updateItem(userId, productId, quantity) {
        const product = await this.productModel.findById(productId).exec();
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        if (quantity > product.stock) {
            throw new common_1.BadRequestException(`Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`);
        }
        const cart = await this.cartModel.findOne({ userId }).exec();
        if (!cart) {
            throw new common_1.NotFoundException('Cart not found');
        }
        const itemIndex = cart.items.findIndex((item) => item.productId.toString() === productId);
        if (itemIndex === -1) {
            throw new common_1.NotFoundException('Item not found in cart');
        }
        cart.items[itemIndex].quantity = quantity;
        await cart.save();
        return this.getCart(userId);
    }
    async removeItem(userId, productId) {
        const cart = await this.cartModel.findOne({ userId }).exec();
        if (!cart) {
            throw new common_1.NotFoundException('Cart not found');
        }
        cart.items = cart.items.filter((item) => item.productId.toString() !== productId);
        await cart.save();
        return this.getCart(userId);
    }
    async clearCart(userId) {
        await this.cartModel.findOneAndUpdate({ userId }, { items: [] }).exec();
        return { message: 'Cart cleared successfully' };
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(cart_schema_1.Cart.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], CartService);
//# sourceMappingURL=cart.service.js.map