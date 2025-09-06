# Transaction Service

NestJS-based transaction processing service for the TUG MyFuel system.

## Overview

The Transaction Service handles fuel transaction processing, webhook management, and implements the Saga pattern for distributed transactions across the TUG ecosystem.

## Features

- **Transaction Processing**: Process fuel purchase transactions
- **Webhook Management**: Handle incoming transaction webhooks from POS systems
- **Saga Pattern**: Orchestrate distributed transactions across services
- **Transaction Status Tracking**: Monitor transaction lifecycle
- **Idempotency**: Prevent duplicate transaction processing
- **Transaction History**: Complete audit trail of all transactions
- **Reconciliation Support**: Transaction matching and reporting

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Patterns**: Saga pattern for distributed transactions
- **Validation**: Class-validator for request validation
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest with comprehensive test coverage

## Environment Variables

```bash
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=transaction_user
DATABASE_PASSWORD=transaction_password
DATABASE_NAME=tug_transactions

# Service Configuration
PORT=3005
NODE_ENV=development

# Service Integration
AUTH_SERVICE_URL=http://localhost:3002
CARD_SERVICE_URL=http://localhost:3003
ORGANIZATION_SERVICE_URL=http://localhost:3004

# Webhook Configuration
WEBHOOK_SECRET=webhook-secret-key
WEBHOOK_TIMEOUT=30000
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

# Start with hot reload
npm run start:dev
```

## API Endpoints

### Transaction Processing
- `POST /transactions/webhook` - Process transaction webhook
- `GET /transactions/:id` - Get transaction details
- `GET /transactions` - List transactions (with filters)
- `POST /transactions/:id/retry` - Retry failed transaction

### Transaction Management
- `PUT /transactions/:id/status` - Update transaction status
- `GET /transactions/:id/history` - Get transaction history
- `GET /transactions/reports/daily` - Daily transaction report

### Health & Monitoring
- `GET /health` - Health check endpoint
- `GET /metrics` - Service metrics

## Transaction Webhook Flow

1. **Webhook Received**: POS system sends transaction data
2. **Validation**: Validate request signature and data format
3. **Card Validation**: Check card status and limits
4. **Balance Check**: Verify organization has sufficient balance
5. **Saga Orchestration**: Execute distributed transaction
6. **Response**: Return transaction result to POS

## Saga Pattern Implementation

The service implements the Saga pattern to handle distributed transactions:

### Transaction Steps
1. **Reserve Balance**: Reserve amount from organization
2. **Update Card Usage**: Update card daily/monthly usage
3. **Confirm Transaction**: Mark transaction as approved
4. **Release/Confirm Reserve**: Finalize balance operation

### Compensation Actions
- Release reserved balance on failure
- Revert card usage updates
- Mark transaction as failed
- Send failure notifications

## Database Schema

The service manages the following entities:
- **Transactions**: Core transaction data
- **Transaction Events**: Saga step tracking
- **Webhook Logs**: Incoming webhook audit
- **Saga States**: Transaction orchestration state

## Transaction Status

- **PENDING**: Transaction initiated, processing
- **APPROVED**: Transaction completed successfully
- **REJECTED**: Transaction denied (insufficient balance, blocked card, etc.)
- **FAILED**: Technical failure during processing
- **CANCELLED**: Transaction was cancelled

## Docker

```bash
# Build image
docker build -t tug-transaction-service .

# Run container
docker run -p 3005:3005 tug-transaction-service
```

## Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# End-to-end tests
npm run test:e2e

# Load testing
npm run test:load

# Test coverage
npm run test:coverage
```

## Webhook Security

- **Signature Verification**: HMAC-SHA256 webhook signatures
- **Timestamp Validation**: Prevent replay attacks
- **IP Whitelist**: Restrict webhook sources (optional)
- **Rate Limiting**: Prevent webhook flooding
- **Idempotency Keys**: Prevent duplicate processing

## Monitoring & Observability

- Transaction success/failure rates
- Processing time metrics
- Saga completion rates
- Error tracking and alerting
- Business metrics (volume, amount)

## Error Handling

- Comprehensive error classification
- Automatic retry mechanisms
- Dead letter queue for failed transactions
- Detailed error reporting
- Circuit breaker pattern for external services

## Performance Considerations

- Database connection pooling
- Transaction batching capabilities
- Async processing where possible
- Caching for frequent lookups
- Load balancing ready

## Development Team

TUG Development Team

## License

UNLICENSED - Internal use only