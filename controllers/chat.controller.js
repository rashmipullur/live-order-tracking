import Chat from '../models/Chat.model.js';
import Order from '../models/order.model.js';
import { generateAIResponse } from '../utils/ai.utils.js';

export const getOrCreateChat = async (req, res, next) => {
    try {
        const { topic = 'general' } = req.query;

        let chat = await Chat.findOne({ userId: req.user._id, topic });
        if (!chat) {
            chat = await Chat.create({ userId: req.user._id, topic, messages: [] });
        }

        res.status(200).json({ success: true, message: 'Chat retrieved successfully', data: chat });

    } catch (error) {
        next(error);
    }
}

export const sendMessage = async (req, res, next) => {
    try {
        const { chatId } = req.params;
        const { message } = req.body;

        if(!message || message.trim() === '') {
            const error = new Error('Message content is required');
            error.statusCode = 400;
            throw error;
        }

        const chat = await Chat.findById(chatId);
        if (!chat) {
            const error = new Error('Chat not found');
            error.statusCode = 404;
            throw error;
        }

        chat.messages.push({ role: 'user', content: message });

        const userOrders = await Order.find({ userId: req.user._id });
        const aiResponse = await generateAIResponse(message, req.user._id, userOrders);

        chat.messages.push({ role: 'assistant', content: aiResponse });

        await chat.save();

        res.status(200).json({ success: true, message: 'Message sent successfully', data: chat });

    } catch (error) {
        next(error);
    }
}

export const getChatHistory = async (req, res, next) => {
    try {
        const { chatId } = req.params;

        const chat = await Chat.findById(chatId);
        if (!chat) {
            const error = new Error("Chat not found");
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({ success: true, data: chat.messages });
    } catch (error) {
        next(error);
    }
}