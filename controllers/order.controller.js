import redis from 'redis';

import Order from '../models/order.model.js';

const redisClient = redis.createClient({
    url: 'redis://127.0.0.1:6379'
})
redisClient.connect().catch(console.error);

export const createOrder = async (req, res, next) => {
    try {
        const { items, totalAmount } = req.body;
        
        const order = await Order.create({ userId: req.user._id, items, totalAmount });

        await redisClient.setEx(`order:${order._id}`, 3600, JSON.stringify(order));
   
        res.status(201).json({ success: true, message: 'Order created successfully', data: order });

    } catch (error) {
        next(error);
    }
}

export const getAllOrders = async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;
        const orders = await Order.find({ userId: req.user._id })
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, message: 'Orders retrieved successfully', data: orders });

    } catch (error) {
        next(error);
    }
}

export const updateOrderStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['dispatched', 'delivered'].includes(status)) {
            const error = new Error('Invalid status');
            error.statusCode = 400;
            throw error;
        }

        const order = await Order.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { status },
            { new: true }
        );

        if (!order) {
            const error = new Error('Order not found');
            error.statusCode = 404;
            throw error;
        }

        await redisClient.del(`order:${id}`);

        req.io.emit('orderUpdated', {
            orderId: order._id.toString(),
            newStatus: order.status,
            updatedAt: order.updatedAt
        })

        res.status(200).json({ success: true, message: 'Order status updated successfully', data: order });

    } catch (error) {
        next(error);
    }
}