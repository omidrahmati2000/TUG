# TUG MyFuel API Gateway

REST API Gateway for MyFuel microservices system providing unified access to transaction, card, and organization management services.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client Apps   │───▶│   API Gateway   │───▶│  Microservices  │
│                 │    │                 │    │                 │
│ • Admin Portal  │    │ • REST API      │    │ • Transactions  │
│ • Customer App  │    │ • gRPC Client   │    │ • Cards         │
│ • POS Terminal  │    │ • Auth & Rate   │    │ • Organizations │
│ • External APIs │    │   Limiting      │    │ • Auth Service  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Features

- **Unified REST API** - Single point of access for all services
- **gRPC Communication** - High-performance communication with microservices  
- **Authentication & Authorization** - JWT and API key support
- **Rate Limiting** - Request throttling and abuse prevention
- **Request/Response Transformation** - Protocol translation
- **Health Monitoring** - Service health checks and monitoring
- **API Documentation** - Auto-generated Swagger/OpenAPI docs
- **Error Handling** - Consistent error responses
- **Request Tracing** - Correlation IDs for debugging

## API Endpoints

### Core Services
- **Gateway Info**: `GET /api/v1` - Service information and available endpoints
- **Health Check**: `GET /health` - Service health status

### Transaction Management  
- `POST /api/v1/transactions/validate` - Validate transaction
- `POST /api/v1/transactions/process` - Process fuel transaction
- `GET /api/v1/transactions/{id}` - Get transaction details
- `GET /api/v1/transactions` - Transaction history with filters

### Card Management
- `GET /api/v1/cards/{id}` - Get card information
- `GET /api/v1/cards/{id}/usage` - Card usage statistics  
- `GET /api/v1/cards/{id}/validate` - Validate card for amount
- `GET /api/v1/cards/{id}/limits` - Check card spending limits

### Organization Management
- `GET /api/v1/organizations/{id}` - Get organization details
- `GET /api/v1/organizations/{id}/balance` - Current balance info
- `GET /api/v1/organizations/{id}/validate` - Validate organization for transaction
- `GET /api/v1/organizations/{id}/balance/history` - Balance operation history

### Webhooks
- `POST /api/v1/transactions/webhook` - External transaction webhook

## Authentication

### Bearer Token (JWT)
```http
Authorization: Bearer <jwt_token>
```

### API Key (Service-to-Service)
```http
X-API-Key: <api_key>
```

## Development

### Prerequisites
- Node.js 18+
- npm 9+

### Setup
```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env

# Start development server
npm run start:dev
```

### Environment Variables
```env
# Server Configuration
PORT=8080
NODE_ENV=development

# Microservice URLs  
TRANSACTION_SERVICE_URL=http://localhost:3001
CARD_SERVICE_URL=http://localhost:3002
ORGANIZATION_SERVICE_URL=http://localhost:3003
AUTH_SERVICE_URL=http://localhost:3004

# Security
JWT_SECRET=your-jwt-secret
API_KEY_HEADER=x-api-key

# Features
SWAGGER_ENABLED=true
RATE_LIMITING_ENABLED=true
```

### Scripts
```bash
npm run start:dev    # Development server with hot reload
npm run build        # Build for production
npm run start:prod   # Production server
npm run lint         # Code linting
npm run test         # Run tests
```

## API Documentation

Interactive API documentation is available at:
- **Development**: http://localhost:8080/api/docs
- **Production**: https://api.tugmyfuel.com/api/docs

## Project Structure

```
src/
├── core/
│   ├── constants/     # Application constants
│   ├── utils/         # Utility functions
│   ├── config/        # Configuration files
│   └── health/        # Health check module
├── modules/
│   ├── gateway/       # Gateway info endpoints
│   ├── transactions/  # Transaction management
│   ├── cards/         # Card management  
│   ├── organizations/ # Organization management
│   └── proxy/         # Service proxy utilities
├── app.module.ts      # Root application module
└── main.ts           # Application entry point
```

## Error Handling

The API Gateway returns consistent error responses:

```json
{
  "statusCode": 400,
  "error": "Bad Request", 
  "message": "Validation failed",
  "timestamp": "2024-12-03T10:30:00.000Z",
  "path": "/api/v1/transactions/validate"
}
```

## Rate Limiting

Default rate limits:
- **100 requests per minute** per IP/API key
- **Health endpoints**: No limit
- **Custom limits**: Configurable per endpoint

## Health Monitoring

Health check endpoint provides:
- Gateway service status
- Microservice connectivity
- Response times
- Error rates

## Security

- **HTTPS**: SSL/TLS encryption in production
- **CORS**: Configurable cross-origin policies  
- **Helmet**: Security headers
- **Input Validation**: Request payload validation
- **Rate Limiting**: DDoS protection
- **Request Size Limits**: Payload size restrictions

## Performance

- **gRPC**: High-performance service communication
- **Connection Pooling**: Persistent connections to services
- **Compression**: Response compression
- **Caching**: Response caching for static data

## Monitoring & Logging

- **Structured Logging**: JSON logs with correlation IDs
- **Request Tracing**: End-to-end request tracking
- **Metrics**: Performance and error metrics
- **Health Checks**: Automated service monitoring

## Deployment

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./
EXPOSE 8080
CMD ["node", "main.js"]
```

### Docker Compose
```yaml
api-gateway:
  image: tug-myfuel/api-gateway
  ports:
    - "8080:8080"
  environment:
    - NODE_ENV=production
  depends_on:
    - transaction-service
    - card-service
    - organization-service
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

Private - TUG MyFuel System