import { Router } from 'express';

import authorize from '../middlewares/auth.middleware.js';
import { getOrCreateChat, sendMessage, getChatHistory } from '../controllers/chat.controller.js';

const chatRouter = Router();

chatRouter.get('/', authorize, getOrCreateChat);
chatRouter.post('/:chatId/message', authorize, sendMessage);
chatRouter.get('/:chatId/history', authorize, getChatHistory);

export default chatRouter;