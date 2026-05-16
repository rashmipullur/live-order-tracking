export const generateAIResponse = async (userQuery, userId, userOrders) => {
    try {
        const allItems = userOrders.flatMap(order => 
            order.items.map(item => ({
                name: item.name,
                qty: item.qty,
                orderId: order._id,
                orderStatus: order.status,
                createdAt: order.createdAt
            }))
        );

        const productContext = allItems.length > 0 
            ? `User's ordered products:\n${allItems.map((item, i) => 
                `${i + 1}. ${item.name} (Quantity: ${item.qty}, Order Status: ${item.orderStatus})`
              ).join('\n')}`
            : 'User has no orders yet.';

        const systemPrompt = `You are a helpful order tracking assistant. Answer questions about the user's orders.

                ${productContext}

                Rules:
                - Answer concisely (1-2 sentences)
                - Only discuss products in their orders
                - Be helpful and friendly`;

        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'mistral',
                prompt: `${systemPrompt}\n\nUser: ${userQuery}\nAssistant:`,
                stream: false
            })
        });

        const data = await response.json();
        return data.response.trim();

    } catch (error) {
        console.error('AI Error:', error);
        return 'Sorry, I encountered an error. Please try again.';
    }
}