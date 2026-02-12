import { Model } from 'mongoose';
import { Cart } from './schemas/cart.schema';
import { Product } from '../products/schemas/product.schema';
import { AddToCartDto } from './dto/add-to-cart.dto';
export declare class CartService {
    private cartModel;
    private productModel;
    constructor(cartModel: Model<Cart>, productModel: Model<Product>);
    getCart(userId: string): Promise<Cart>;
    addItem(userId: string, addToCartDto: AddToCartDto): Promise<Cart>;
    updateItem(userId: string, productId: string, quantity: number): Promise<Cart>;
    removeItem(userId: string, productId: string): Promise<Cart>;
    clearCart(userId: string): Promise<{
        message: string;
    }>;
}
