# Car Bidding System

A scalable live car bidding system built with NestJS, featuring real-time WebSocket communication, PostgreSQL database, Redis caching, and RabbitMQ message queuing.

## Features

- **Real-time Bidding**: WebSocket-based live bidding with Socket.IO
- **Database Integration**: PostgreSQL with Prisma ORM for data persistence
- **Caching**: Redis for caching and pub/sub functionality
- **Message Queuing**: RabbitMQ for reliable message processing
- **DDoS Protection**: Rate limiting and throttling mechanisms
- **Scalable Architecture**: Designed to handle high-frequency bids

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL
- Redis
- RabbitMQ

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nest-car-bidding-system
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev
```

4. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database and service URLs
```

5. Start the application:
```bash
npm run start:dev
```

## Environment Variables

Create a `.env` file with the following variables:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/car_bidding_db?schema=public"
REDIS_URL="redis://localhost:6379"
RABBITMQ_URL="amqp://guest:guest@localhost:5672"
PORT=3000
NODE_ENV=development
```

## API Endpoints

### REST API

- `GET /auctions` - Get all active auctions
- `GET /auctions/:id` - Get specific auction details
- `GET /auctions/:id/bids` - Get bid history for an auction
- `POST /bids` - Place a new bid
- `POST /auctions/:id/end` - End an auction

### WebSocket Events

Connect to `/bidding` namespace:

- `joinAuction` - Join an auction room
- `placeBid` - Place a bid in real-time
- `leaveAuction` - Leave an auction room

### WebSocket Events (Server to Client)

- `auctionJoined` - Confirmation of joining an auction
- `bidPlaced` - Notification of a new bid
- `auctionEnded` - Notification when auction ends
- `error` - Error messages

## WebSocket Usage Example

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/bidding', {
  auth: {
    userId: 'user-123' // User authentication
  }
});

// Join an auction
socket.emit('joinAuction', { auctionId: 'auction-123' });

// Listen for auction updates
socket.on('auctionJoined', (data) => {
  console.log('Joined auction:', data);
});

// Place a bid
socket.emit('placeBid', { 
  auctionId: 'auction-123', 
  amount: 50000 
});

// Listen for bid updates
socket.on('bidPlaced', (data) => {
  console.log('New bid placed:', data);
});
```

## Architecture

### Components

1. **WebSocket Gateway**: Handles real-time communication
2. **Bidding Service**: Core business logic for bid processing
3. **Prisma Service**: Database operations with transactions
4. **Redis Service**: Caching and pub/sub for real-time updates
5. **RabbitMQ Service**: Message queuing for reliability
6. **Rate Limit Guard**: DDoS protection

### Database Schema

- **Users**: User accounts and authentication
- **Cars**: Car information for auctions
- **Auctions**: Auction details and status
- **Bids**: Bid history and amounts

### Message Flow

1. Client connects via WebSocket
2. Client joins auction room
3. Client places bid
4. Bid is validated and stored in database
5. Redis cache is updated
6. RabbitMQ message is published
7. All connected clients receive real-time update

## DDoS Protection

- Rate limiting for WebSocket connections (10 per IP per minute)
- Rate limiting for bid placement (30 per IP per minute)
- Request throttling with configurable limits
- Redis-based rate limiting with automatic expiration

## Development

### Running in Development Mode

```bash
npm run start:dev
```

### Running Tests

```bash
npm run test
npm run test:e2e
```

### Database Management

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Reset database
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Configure production database URLs
3. Set up Redis and RabbitMQ clusters
4. Use PM2 or similar process manager
5. Configure reverse proxy (nginx)
6. Set up monitoring and logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.
