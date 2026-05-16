import io from 'socket.io-client';

const socket = io('http://localhost:5500', {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5
});

socket.on('connect', () => {
    console.log('connected to server:', socket.id);
});

socket.on('orderUpdated', (data) => {
    console.log('order Status Updated:', {
        orderId: data.orderId,
        newStatus: data.newStatus,
        updatedAt: data.updatedAt,
        timestamp: new Date().toLocaleTimeString()
    });
});

socket.on('disconnect', () => {
    console.log('disconnected from server');
});

socket.on('connect_error', (error) => {
    console.error('connection error:', error.message);
});

process.on('SIGINT', () => {
    console.log('closing connection...');
    socket.disconnect();
    process.exit(0);
});

export default socket;