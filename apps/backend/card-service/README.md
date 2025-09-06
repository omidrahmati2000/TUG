# Card Service

NestJS-based fuel card management service for the TUG MyFuel system.

## Overview

The Card Service manages fuel cards, their limits, usage tracking, and transaction validation for the TUG ecosystem.

## Features

- **Card Management**: CRUD operations for fuel cards
- **Usage Tracking**: Monitor daily, weekly, and monthly usage
- **Limit Management**: Configure and enforce spending limits
- **Transaction Validation**: Validate cards before fuel purchases
- **Card Security**: Block/unblock cards, PIN management
- **Expiry Management**: Track and handle card expiry dates
- **Organization Integration**: Link cards to organizations

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Validation**: Class-validator for request validation
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest with comprehensive test coverage

## Environment Variables

```bash
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=card_user
DATABASE_PASSWORD=card_password
DATABASE_NAME=tug_cards

# Service Configuration
PORT=3003
NODE_ENV=development

# Organization Service Integration
ORGANIZATION_SERVICE_URL=http://localhost:3004
```

## Installation

```bash
npm install
```

## Development

```bash
# Start in development mode
npm run dev

# Run database migrations
npm run migration:run

# Run tests
npm run test

# Generate API documentation
npm run docs
```

## API Endpoints

### Card Management
- `POST /cards` - Create new card
- `GET /cards/:id` - Get card details
- `PUT /cards/:id` - Update card information
- `DELETE /cards/:id` - Delete card
- `GET /organization/:orgId/cards` - Get organization cards

### Card Operations
- `POST /cards/:id/activate` - Activate card
- `POST /cards/:id/block` - Block card
- `POST /cards/:id/unblock` - Unblock card
- `POST /cards/:id/set-pin` - Set card PIN
- `POST /cards/:id/verify-pin` - Verify card PIN

### Transaction Support
- `POST /cards/validate` - Validate card for transaction
- `POST /cards/:id/update-usage` - Update card usage
- `GET /cards/:id/limits` - Get card limits
- `PUT /cards/:id/limits` - Update card limits

## Database Schema

The service manages the following entities:
- **Cards**: Core card information and metadata
- **Card Limits**: Daily, weekly, and monthly spending limits
- **Usage History**: Track card usage over time

## Card States

- **ACTIVE**: Card is active and can be used
- **BLOCKED**: Card is blocked and cannot be used
- **EXPIRED**: Card has passed its expiry date
- **CANCELLED**: Card has been permanently cancelled

## Card Types

- **FUEL**: Standard fuel card for gasoline and diesel
- **PREMIUM**: Premium card with additional benefits
- **FLEET**: Fleet management card for commercial use

## Docker

```bash
# Build image
docker build -t tug-card-service .

# Run container
docker run -p 3003:3003 tug-card-service
```

## Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# Test coverage
npm run test:coverage

# Load testing
npm run test:load
```

## Monitoring & Logging

- Health check endpoint: `GET /health`
- Metrics endpoint: `GET /metrics`
- Structured logging with correlation IDs
- Performance monitoring for card validation

## Security Features

- PIN encryption using bcrypt
- Rate limiting on sensitive operations
- Input validation and sanitization
- Card number masking in logs
- Audit trail for card operations

## Development Team

TUG Development Team

## License

UNLICENSED - Internal use only