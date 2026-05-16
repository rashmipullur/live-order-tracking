import { Router } from 'express';
import { createOrder, getAllOrders, updateOrderStatus } from '../controllers/order.controller.js';
import authorize from '../middlewares/auth.middleware.js';

const orderRouter = Router();

orderRouter.post('/', authorize, createOrder);
orderRouter.get('/', authorize, getAllOrders);
orderRouter.put('/:id/status', authorize, updateOrderStatus);

export default orderRouter;