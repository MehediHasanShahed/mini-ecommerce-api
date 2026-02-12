import { Model, Connection } from 'mongoose';
import { Order, OrderStatus } from './schemas/order.schema';
import { Cart } from '../cart/schemas/cart.schema';
import { Product } from '../products/schemas/product.schema';
import { User } from '../users/schemas/user.schema';
export declare class OrdersService {
    private orderModel;
    private cartModel;
    private productModel;
    private userModel;
    private connection;
    constructor(orderModel: Model<Order>, cartModel: Model<Cart>, productModel: Model<Product>, userModel: Model<User>, connection: Connection);
    placeOrder(userId: string): Promise<Order>;
    getUserOrders(userId: string): Promise<Order[]>;
    getOrderById(orderId: string, userId: string): Promise<Order>;
    cancelOrder(orderId: string, userId: string): Promise<Order>;
    getAllOrders(): Promise<Order[]>;
    updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order>;
}
