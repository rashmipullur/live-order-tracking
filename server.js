import express from 'express';
import cookieParser from 'cookie-parser';
import { Server } from 'socket.io';
import { createServer } from 'http';

import { PORT } from './config/env.js';

import authRouter from './routes/auth.routes.js';
import orderRouter from './routes/order.routes.js';
import chatRouter from './routes/chat.routes.js';
import errorMiddleware from './middlewares/error.middleware.js';
import connectToDatabase from './database/mongodb.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use((req, res, next) => {
    req.io = io;
    next();
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/orders', orderRouter);
app.use('/api/v1/chat', chatRouter);

app.use(errorMiddleware);

io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('user disconnected:', socket.id);
  });
})

app.get('/', (req, res) => {
  res.send('welcome to the live order tracking API');
});

httpServer.listen(PORT, async () => {
  console.log(`Live order tracking API is running on https://localhost:${PORT}`);

  await connectToDatabase();
});

export default app;