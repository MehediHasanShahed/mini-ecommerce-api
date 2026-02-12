import { OrdersService } from './orders.service';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
export declare class OrdersController {
    private ordersService;
    constructor(ordersService: OrdersService);
    placeOrder(req: any): Promise<import("./schemas/order.schema").Order>;
    getUserOrders(req: any): Promise<import("./schemas/order.schema").Order[]>;
    getAllOrders(): Promise<import("./schemas/order.schema").Order[]>;
    getOrderById(id: string, req: any): Promise<import("./schemas/order.schema").Order>;
    cancelOrder(id: string, req: any): Promise<import("./schemas/order.schema").Order>;
    updateOrderStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<import("./schemas/order.schema").Order>;
}
