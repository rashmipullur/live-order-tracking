# Live Order Tracking API

A production-grade backend service for managing orders, real-time status updates, and AI-powered chat support. Built with Node.js, Express, MongoDB, Redis, and Socket.IO.

## Features

- User authentication with JWT tokens
- Order creation, retrieval, and status management
- Redis caching for optimized performance
- Real-time order status updates via Socket.IO
- AI-powered chat system for product inquiries
- Comprehensive error handling and validation
- MongoDB transactions for data integrity

## Tech Stack

- Node.js with ES modules
- Express.js for REST API
- MongoDB with Mongoose ODM
- Redis for caching
- Socket.IO for real-time communication
- Ollama for local AI inference
- ESLint for code quality

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- Redis (local or cloud instance)
- Ollama (for AI chat feature)

## Installation

1. Clone or extract the project:
```bash
cd live-order-tracking
```

2. Install dependencies:
```bash
npm install
```

3. Install Ollama for AI chat:
   - Download from https://ollama.ai
   - Run: `ollama pull mistral`
   - Run: `ollama serve` (in a separate terminal)

4. Configure environment variables:

Create `.env.development.local`:
```
PORT=5000
NODE_ENV=development
DB_URI=mongodb://localhost:27017/live-order-tracking
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
```

## Running the Application

Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Create new user account
- `POST /api/v1/auth/login` - Login and receive JWT token

### Orders
- `POST /api/v1/orders` - Create new order (requires auth)
- `GET /api/v1/orders` - Get all orders with pagination (requires auth)
- `PUT /api/v1/orders/:id/status` - Update order status (requires auth)

### Chat
- `GET /api/v1/chat` - Create or retrieve chat session (requires auth)
- `POST /api/v1/chat/:chatId/message` - Send message to AI chat (requires auth)
- `GET /api/v1/chat/:chatId/history` - Get chat history (requires auth)

## Real-Time Updates

Connect to Socket.IO server at `http://localhost:5000` to receive real-time order status updates:

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000');
socket.on('orderUpdated', (data) => {
  console.log('Order Updated:', data);
});
```

A client example is provided in `socket-client.js`. Run it with:
```bash
node socket-client.js
```

## Testing with Postman

1. Register a user: `POST /api/v1/auth/register`
   ```json
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "password123"
   }
   ```

2. Login: `POST /api/v1/auth/login`
   ```json
   {
     "email": "john@example.com",
     "password": "password123"
   }
   ```
   Copy the token from response.

3. Add Bearer token to all subsequent requests in Authorization header:
   ```
   Authorization: Bearer <token>
   ```

4. Create order: `POST /api/v1/orders`
   ```json
   {
     "items": [
       {"name": "bag", "qty": 5},
       {"name": "mugs", "qty": 10}
     ],
     "totalAmount": 250
   }
   ```

5. Chat: `POST /api/v1/chat/{chatId}/message`
   ```json
   {
     "message": "what products have I ordered?"
   }
   ```

## Project Structure

```
live-order-tracking/
├── config/
│   └── env.js
├── controllers/
│   ├── auth.controller.js
│   ├── order.controller.js
│   └── chat.controller.js
├── database/
│   └── mongodb.js
├── middlewares/
│   ├── auth.middleware.js
│   └── error.middleware.js
├── models/
│   ├── user.model.js
│   ├── order.model.js
│   └── chat.model.js
├── routes/
│   ├── auth.routes.js
│   ├── order.routes.js
│   └── chat.routes.js
├── utils/
│   └── ai.utils.js
├── socket-client.js
├── server.js
├── package.json
└── .env.development.local
```

## Key Implementation Details

### Authentication
JWT-based authentication with bcrypt password hashing. All protected routes require valid Bearer token in Authorization header.

### Order Management
Orders are stored in MongoDB with full ACID support via transactions. Redis caches order data for 1 hour to optimize retrieval performance.

### Real-Time Updates
Socket.IO broadcasts order status changes to all connected clients in real-time, enabling live tracking.

### AI Chat
Powered by Ollama with Mistral 7B model running locally. The system does not require any external API keys or cloud services. Chat maintains conversation history and searches user's order database to provide contextual, product-aware responses.

## Error Handling

The API implements comprehensive error handling for:
- Invalid input validation
- MongoDB errors (duplicate keys, validation failures)
- Authentication failures
- Not found resources
- Server errors

All errors follow a consistent JSON response format with appropriate HTTP status codes.

## Notes

- Ensure MongoDB and Redis services are running before starting the application
- Ollama must be running in background for chat feature to work
- All requests to protected routes must include valid JWT token
- Chat system searches only the authenticated user's own orders

## Development

Run ESLint to check code quality:
```bash
npx eslint .
```

Fix ESLint issues:
```bash
npx eslint . --fix
```

## License

Private project for interview submission.
