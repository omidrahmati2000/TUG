# Organization Service

NestJS-based organization and balance management service for the TUG MyFuel system.

## Overview

The Organization Service manages organizations, their balance accounts, transaction history, and financial operations within the TUG ecosystem.

## Features

- **Organization Management**: CRUD operations for organizations
- **Balance Management**: Track and manage organization balances
- **Balance History**: Complete audit trail of balance changes
- **Credit/Debit Operations**: Handle balance top-ups and deductions
- **Reserved Balance**: Support for transaction reservations
- **Financial Reporting**: Balance reports and transaction summaries
- **Multi-Currency Support**: Handle different currencies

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
DATABASE_USERNAME=org_user
DATABASE_PASSWORD=org_password
DATABASE_NAME=tug_organizations

# Service Configuration
PORT=3004
NODE_ENV=development

# Integration
AUTH_SERVICE_URL=http://localhost:3002
CARD_SERVICE_URL=http://localhost:3003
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

# Seed initial data
npm run seed

# Run tests
npm run test
```

## API Endpoints

### Organization Management
- `POST /organizations` - Create new organization
- `GET /organizations` - List organizations
- `GET /organizations/:id` - Get organization details
- `PUT /organizations/:id` - Update organization
- `DELETE /organizations/:id` - Delete organization

### Balance Operations
- `GET /organizations/:id/balance` - Get current balance
- `POST /organizations/:id/credit` - Credit balance
- `POST /organizations/:id/debit` - Debit balance
- `POST /organizations/:id/reserve` - Reserve balance for transaction
- `POST /organizations/:id/confirm` - Confirm reserved transaction
- `POST /organizations/:id/release` - Release reserved balance

### History & Reporting
- `GET /organizations/:id/history` - Get balance history
- `GET /organizations/:id/transactions` - Get transaction summary
- `GET /organizations/:id/reports/monthly` - Monthly financial report

## Database Schema

The service manages the following entities:
- **Organizations**: Company/client information
- **Balance History**: Complete transaction history
- **Reserved Balances**: Temporary balance holds

## Organization Status

- **ACTIVE**: Organization is active and operational
- **SUSPENDED**: Organization is temporarily suspended
- **INACTIVE**: Organization is deactivated

## Balance Operations

### Credit Operations
- Initial balance setup
- Top-up payments
- Refunds and adjustments
- Interest/bonus credits

### Debit Operations
- Fuel transaction charges
- Service fees
- Penalty deductions
- Balance corrections

### Reservation System
- Reserve balance during transaction processing
- Confirm reservation on successful transaction
- Release reservation on failed transaction
- Automatic reservation cleanup

## Docker

```bash
# Build image
docker build -t tug-organization-service .

# Run container
docker run -p 3004:3004 tug-organization-service
```

## Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# Test coverage
npm run test:coverage

# Performance tests
npm run test:performance
```

## Monitoring & Logging

- Health check endpoint: `GET /health`
- Metrics endpoint: `GET /metrics`
- Balance monitoring and alerts
- Transaction audit logging
- Financial reconciliation reports

## Security Features

- Balance operation audit trails
- Financial transaction encryption
- Rate limiting on balance operations
- Input validation and sanitization
- Multi-level approval workflows (future)

## Financial Controls

- Daily transaction limits
- Balance threshold monitoring
- Overdraft protection
- Currency conversion handling
- Reconciliation processes

## Development Team

TUG Development Team

## License

UNLICENSED - Internal use only