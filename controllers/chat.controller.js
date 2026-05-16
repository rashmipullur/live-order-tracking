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
        // const aiResponse = await generateAIResponse(message, req.user._id); // using custom AI response generator
        chat.messages.push({ role: 'assistant', content: aiResponse });

        await chat.save();

        res.status(200).json({ success: true, message: 'Message sent successfully', data: chat });

    } catch (error) {
        next(error);
    }
}
// custom AI response generatorr
// const generateAIResponse = async (userQuery, userId) => {
//     try {
//         const userOrders = await Order.find({ userId }).select('items');
//         const allItems = userOrders.flatMap(order => order.items);

//         const queryLower = userQuery.toLowerCase();

//         const matchedItems = allItems.filter(item => 
//             item.name.toLowerCase().includes(queryLower)
//         );

//         if (matchedItems.length > 0) {
//             const itemsList = matchedItems
//                 .map(i => `${i.name} (Quantity: ${i.qty})`)
//                 .join(', ');
//             return `Found ${matchedItems.length} product(s): ${itemsList}. Would you like more details?`;
//         }

//         if (queryLower.includes('all') || queryLower.includes('list') || queryLower.includes('products') || queryLower.includes('name')) {
//             if (allItems.length === 0) {
//                 return 'You haven\'t placed any orders yet.';
//             }
//             const productList = allItems
//                 .map((item, i) => `${i + 1}. ${item.name} (Qty: ${item.qty})`)
//                 .join('\n');
//             return `Here are your products:\n${productList}`;
//         }

//         return `I didn't find any product matching "${userQuery}". Try asking about "all products" or a specific item name.`;

//     } catch (error) {
//         console.error('Error:', error);
//         return 'Error processing your request.';
//     }
// }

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