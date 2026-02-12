import { Model } from 'mongoose';
import { Order } from '../orders/schemas/order.schema';
export declare class PaymentsService {
    private orderModel;
    constructor(orderModel: Model<Order>);
    simulatePayment(orderId: string, userId: string): Promise<{
        message: string;
        order: Order;
    }>;
}
