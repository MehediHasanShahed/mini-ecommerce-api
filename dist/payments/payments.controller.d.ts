import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private paymentsService;
    constructor(paymentsService: PaymentsService);
    simulatePayment(orderId: string, req: any): Promise<{
        message: string;
        order: import("../orders/schemas/order.schema").Order;
    }>;
}
