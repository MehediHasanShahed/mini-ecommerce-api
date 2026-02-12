import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
export declare class CartController {
    private cartService;
    constructor(cartService: CartService);
    getCart(req: any): Promise<import("./schemas/cart.schema").Cart>;
    addItem(req: any, addToCartDto: AddToCartDto): Promise<import("./schemas/cart.schema").Cart>;
    updateItem(req: any, productId: string, updateCartItemDto: UpdateCartItemDto): Promise<import("./schemas/cart.schema").Cart>;
    removeItem(req: any, productId: string): Promise<import("./schemas/cart.schema").Cart>;
    clearCart(req: any): Promise<{
        message: string;
    }>;
}
