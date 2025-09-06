# TUG MyFuel System

[![CI/CD Pipeline](https://github.com/username/tug/workflows/CI/CD%20Pipeline/badge.svg)](https://github.com/username/tug/actions)
[![Security Scan](https://github.com/username/tug/workflows/Security%20Scan/badge.svg)](https://github.com/username/tug/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7%2B-blue)](https://www.typescriptlang.org/)

A comprehensive enterprise-grade fuel management system built with microservices architecture, designed for fleet card management, real-time transaction processing, and organizational balance administration. Features a complete **3-panel architecture** with Admin Portal, Customer Portal, and POS Terminal for comprehensive fuel station management.

## 🎯 Implementation Highlights

This project demonstrates a **production-ready microservices implementation** with:

### ✅ **Saga Pattern Orchestration**
- Complete 5-step transaction orchestration with compensation logic
- Distributed transaction management across multiple services
- Idempotency handling to prevent duplicate transactions
- Error handling and automatic rollback capabilities

### ✅ **Microservices Architecture**
- Database-per-service pattern with PostgreSQL separation
- Inter-service HTTP communication with simplified clients
- Docker containerization with multi-stage builds
- Health checks and service discovery

### ✅ **Advanced TypeScript Implementation**
- Strict TypeScript configuration across all services
- NestJS 11.x framework with modern patterns
- Type-safe API contracts and DTOs
- Comprehensive error handling

### ✅ **Production-Ready Infrastructure**
- Docker Compose orchestration with proper networking
- Environment-based configuration management
- Service mesh communication patterns
- Comprehensive logging and monitoring setup

## 🏗️ Architecture Overview

TUG MyFuel is built using a modern microservices architecture with the following components:

### Backend Services (Microservices)
- **🔐 Auth Service** - Authentication, authorization, and user management (Port 3002)
- **💳 Card Service** - Manages fuel card lifecycle, limits, and security (Port 3003)
- **🏢 Organization Service** - Organization management and balance operations (Port 3004)
- **🔄 Transaction Service** - Handles fuel card transactions with Saga pattern (Port 3005)
- **🌐 API Gateway** - Central routing, proxying, and service orchestration (Port 3001)

### Frontend Applications (3-Panel Architecture)
- **👨‍💼 Admin Portal** - System administration, organization management, balance control
- **👥 Customer Portal** - Fleet management, card creation, usage monitoring
- **⛽ POS Terminal** - Fuel station interface for real-time transaction processing

### Technology Stack

#### Backend Services
- **Runtime**: Node.js 22.x
- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.7.x
- **Database**: PostgreSQL 16+ with TypeORM
- **Caching**: Redis 7.x
- **Message Queue**: Redis/Bull for job processing
- **Authentication**: JWT with refresh tokens
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI 3.0

#### Frontend
- **Framework**: React 18.x with TypeScript
- **Build Tool**: Vite 6.x
- **UI Library**: Tailwind CSS + Radix UI
- **State Management**: Zustand + TanStack Query
- **Charts**: Chart.js + Recharts
- **Testing**: Vitest + Testing Library

#### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Orchestration**: Kubernetes with Helm charts
- **CI/CD**: GitHub Actions
- **Monitoring**: Prometheus + Grafana
- **Logging**: Winston + ELK Stack
- **Security**: Snyk, Trivy, CodeQL

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- Docker & Docker Compose
- Git

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd TUG
   ```

2. **Start with Docker Compose**
   ```bash
   docker compose up -d
   ```

3. **Access the applications**
   - **API Gateway**: http://localhost:3001 (Central API & Documentation)
   - **Auth Service**: http://localhost:3002 (Authentication)
   - **Card Service**: http://localhost:3003 (Card Management)
   - **Organization Service**: http://localhost:3004 (Organization & Balance Management)
   - **Transaction Service**: http://localhost:3005 (Transaction Processing)
   - **Admin Portal**: http://localhost:3100 (System administration)
   - **Customer Portal**: http://localhost:3200 (Fleet management)
   - **POS Terminal**: http://localhost:3050 (Fuel station interface)

4. **Demo Credentials** (All frontends have mock data enabled by default)
   - **Admin Portal**: `admin@tug-fuel.com` / `Admin@123` (Super Admin)
   - **Customer Portal**: `customer@parslogistics.ir` / `Customer@123` (Customer)
   - **POS Terminal**: `demo-api-key` (Station API Key)
   - **Full credentials list**: See [DEMO-CREDENTIALS.md](./DEMO-CREDENTIALS.md)

### Local Development

For local development without Docker:

1. **Start infrastructure services**
   ```bash
   docker compose up -d postgres redis rabbitmq
   ```

2. **Run individual services**
   ```bash
   # Terminal 1: Auth Service
   cd apps/backend/auth-service
   npm install && npm run start:dev
   
   # Terminal 2: Card Service  
   cd apps/backend/card-service
   npm install && npm run start:dev
   
   # Terminal 3: Organization Service
   cd apps/backend/organization-service
   npm install && npm run start:dev
   
   # Terminal 4: Transaction Service
   cd apps/backend/transaction-service
   npm install && npm run start:dev
   
   # Terminal 5: API Gateway
   cd apps/api-gateway
   npm install && npm run start:dev
   
   # Terminal 6: Admin Portal
   cd apps/frontend/admin-portal
   npm install && npm run dev
   ```

### Development Mode

```bash
# Start all services in development mode
npm run dev

# Or start individual services
npm run dev:auth
npm run dev:card
npm run dev:organization
npm run dev:transaction
npm run dev:gateway
npm run dev:frontend
```

## 📖 Documentation

### Service Documentation
- [Auth Service](./apps/backend/auth-service/README.md) - Authentication and authorization
- [Card Service](./apps/backend/card-service/README.md) - Fuel card management
- [Organization Service](./apps/backend/organization-service/README.md) - Organization and balance management
- [Transaction Service](./apps/backend/transaction-service/README.md) - Transaction processing with Saga pattern
- [API Gateway](./apps/api-gateway/README.md) - Central routing and proxying
- [Admin Portal](./apps/frontend/admin-portal/README.md) - Administrative dashboard
- [Customer Portal](./apps/frontend/customer-portal/README.md) - Customer interface
- [POS Terminal](./apps/frontend/pos-terminal/README.md) - Point of sale terminal

### Architecture Guides
- [Microservices Architecture](./docs/architecture/microservices.md)
- [Database Design](./docs/architecture/database.md)
- [Authentication & Security](./docs/architecture/security.md)
- [Event-Driven Architecture](./docs/architecture/events.md)

### Deployment Guides  
- [Docker Deployment](./docs/deployment/docker.md)
- [Kubernetes Deployment](./docs/deployment/kubernetes.md)
- [AWS EKS Deployment](./docs/deployment/aws-eks.md)
- [Monitoring & Logging](./docs/deployment/monitoring.md)

## 🧪 Testing

### Development Testing Tools

The project includes comprehensive testing tools organized in the `dev-tools/` directory:

#### HTTP API Testing
```bash
# HTTP test files for manual API testing
# Located in dev-tools/http-tests/
- api-flow-test.http          # Complete API flow testing
- api-test-examples.http      # Individual endpoint examples
```

#### JavaScript Test Scripts
```bash
# JavaScript test scripts for automated testing
# Located in dev-tools/js-tests/
node dev-tools/js-tests/test-complete-flow.js      # End-to-end flow testing
node dev-tools/js-tests/test-business-logic.js     # Business logic validation
node dev-tools/js-tests/test-main-flows.js         # Main system flows
node dev-tools/js-tests/check-users.js             # User validation scripts
```

#### Unit and Integration Tests
```bash
# Run tests for individual services
npm run test                    # All services
npm run test:unit              # Unit tests only
npm run test:integration       # Integration tests only
npm run test:e2e              # End-to-end tests
npm run test:coverage         # Test coverage reports
```

#### Frontend Demo & Testing
All frontend applications include comprehensive mock data and can run independently:

```bash
# Run individual frontend applications with mock data
cd apps/frontend/admin-portal && npm run dev      # Port 3100
cd apps/frontend/customer-portal && npm run dev   # Port 3200  
cd apps/frontend/pos-terminal && npm run dev      # Port 3050

# All apps include:
# - Mock authentication with demo credentials
# - Complete mock data sets (organizations, cards, transactions)
# - Realistic API simulation with loading states
# - Full functionality testing without backend services
```

📋 **Demo Credentials**: See [DEMO-CREDENTIALS.md](./DEMO-CREDENTIALS.md) for complete testing guide

### Test Coverage

| Component | Implementation | Status |
|-----------|----------------|--------|
| Saga Orchestration | ✅ Complete | Ready |
| Transaction Processing | ✅ Complete | Ready |
| Card Validation | ✅ Complete | Ready |
| Organization Management | ✅ Complete | Ready |
| Admin Portal | ✅ Complete | Ready |
| Docker Deployment | ✅ Complete | Ready |

## 🔐 Security Features

- **🔒 JWT Authentication** with refresh token rotation
- **🛡️ Role-Based Access Control** (RBAC) with granular permissions
- **🔐 PIN Security** with bcrypt hashing and attempt limiting
- **⚡ Rate Limiting** with Redis-based throttling
- **🚨 Security Scanning** with automated vulnerability detection
- **📝 Audit Logging** for all critical operations
- **🔍 Input Validation** with comprehensive sanitization
- **🌐 CORS Protection** with configurable origins
- **🔧 Helmet.js** for security headers

## 📁 Project Structure

```
TUG/
├── apps/
│   ├── backend/
│   │   ├── auth-service/                 # Authentication & authorization
│   │   │   ├── src/
│   │   │   │   ├── auth/                # Auth controllers & services
│   │   │   │   ├── users/               # User management
│   │   │   │   ├── entities/            # Database entities
│   │   │   │   └── seeders/             # Database seeders
│   │   │   ├── Dockerfile
│   │   │   └── .env.example
│   │   ├── card-service/                 # Card management
│   │   │   ├── src/
│   │   │   │   ├── cards/               # Card controllers & services
│   │   │   │   └── modules/             # Card modules & entities
│   │   │   ├── Dockerfile
│   │   │   └── .env.example
│   │   ├── organization-service/         # Organization & balance
│   │   │   ├── src/
│   │   │   │   ├── organizations/       # Organization management
│   │   │   │   └── entities/            # Database entities
│   │   │   ├── Dockerfile
│   │   │   └── .env.example
│   │   └── transaction-service/          # Transaction processing
│   │       ├── src/
│   │       │   ├── transactions/        # Transaction logic
│   │       │   └── modules/saga/        # Saga pattern implementation
│   │       ├── Dockerfile
│   │       └── .env.example
│   ├── api-gateway/                      # API Gateway
│   │   ├── Dockerfile
│   │   └── .env
│   └── frontend/
│       ├── admin-portal/                 # React admin dashboard
│       │   ├── src/
│       │   │   ├── components/          # UI components
│       │   │   ├── contexts/            # React contexts
│       │   │   ├── pages/               # Page components
│       │   │   └── services/            # API services
│       │   ├── Dockerfile
│       │   └── .env.example
│       ├── customer-portal/              # Customer interface
│       │   ├── src/
│       │   │   ├── components/          # UI components
│       │   │   ├── pages/               # Customer pages
│       │   │   └── services/            # API services
│       │   ├── Dockerfile
│       │   └── .env.example
│       └── pos-terminal/                 # POS terminal interface
│           ├── src/
│           │   ├── components/          # Terminal components
│           │   └── services/            # POS services
│           ├── Dockerfile
│           └── .env.example
├── dev-tools/                           # Development utilities
│   ├── http-tests/                      # HTTP test files
│   └── js-tests/                        # JavaScript test scripts
├── scripts/                             # Database and deployment scripts
├── docker-compose.yml                   # Docker orchestration
├── .gitignore                          # Git ignore rules
└── README.md                           # This file
```

## 📊 Key Features

### Transaction Management
- ✅ Real-time fuel card transaction processing
- ✅ Multi-level authorization (card, organization, limit checks)
- ✅ Automatic settlement and reconciliation
- ✅ Transaction lifecycle management
- ✅ Comprehensive audit trails

### Card Management
- ✅ Complete card lifecycle (creation, activation, blocking, cancellation)
- ✅ Multi-level spending limits (daily, weekly, monthly)
- ✅ PIN management with security controls
- ✅ Usage tracking and automatic resets
- ✅ Geolocation and time restrictions

### Organization Management
- ✅ Hierarchical organization structure (parent/subsidiary)
- ✅ Real-time balance management with Decimal.js precision
- ✅ Balance operations (top-up, adjustment, transfer, refund)
- ✅ Comprehensive balance history and audit trails
- ✅ Multi-currency support

### Admin Portal
- ✅ Responsive React dashboard with modern UI
- ✅ Real-time data visualization with charts
- ✅ Bulk operations for efficiency
- ✅ Advanced filtering and searching
- ✅ Export functionality (CSV, Excel)
- ✅ Dark/light theme support

## 🔄 API Endpoints

### Core Endpoints

#### API Gateway (Port 3001)
```
GET    /health                        # Health check
GET    /v1/*                          # Proxy to microservices
POST   /v1/auth/login                 # User authentication
POST   /v1/transactions/webhook       # Transaction webhook endpoint
```

#### Auth Service (Port 3002)
```
POST   /auth/login                    # User login
POST   /auth/logout                   # User logout
POST   /auth/refresh                  # Refresh token
GET    /users                         # List users
POST   /users                         # Create user
GET    /roles                         # List roles
GET    /permissions                   # List permissions
```

#### Card Service (Port 3003)
```
GET    /cards                         # List cards
POST   /cards                         # Create card
GET    /cards/:id                     # Get card details
PUT    /cards/:id                     # Update card
POST   /cards/:id/activate            # Activate card
POST   /cards/:id/block               # Block card
POST   /cards/validate                # Validate card for transaction
```

#### Organization Service (Port 3004)
```
GET    /organizations                 # List organizations
POST   /organizations                 # Create organization
GET    /organizations/:id             # Get organization
PUT    /organizations/:id             # Update organization
GET    /organizations/:id/balance     # Get balance
POST   /organizations/:id/credit      # Credit balance
POST   /organizations/:id/debit       # Debit balance
```

#### Transaction Service (Port 3005)
```
POST   /transactions/webhook          # Process transaction webhook
GET    /transactions                  # List transactions
GET    /transactions/:id              # Get transaction details
GET    /health                        # Health check
```

## 🌍 Environment Configuration

### Environment Variables

Each service uses environment-specific configuration:

```bash
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=your_user
DATABASE_PASSWORD=your_password

# Redis  
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# Service URLs
AUTH_SERVICE_URL=http://localhost:3002
CARD_SERVICE_URL=http://localhost:3003
ORGANIZATION_SERVICE_URL=http://localhost:3004
TRANSACTION_SERVICE_URL=http://localhost:3005
```

## 🚀 Deployment

### Docker Deployment
```bash
# Build all services
npm run docker:build

# Start with Docker Compose
docker-compose up -d

# Scale services
docker-compose up -d --scale transaction-service=3
```

### Kubernetes Deployment
```bash
# Install with Helm
helm install tug ./helm/tug

# Upgrade deployment  
helm upgrade tug ./helm/tug --set image.tag=v1.0.0

# Check status
kubectl get pods -n tug
```

### Production Checklist

- [ ] Configure production environment variables
- [ ] Set up SSL/TLS certificates  
- [ ] Configure database connection pooling
- [ ] Set up monitoring and alerting
- [ ] Configure log aggregation
- [ ] Set up automated backups
- [ ] Configure horizontal pod autoscaling
- [ ] Set up ingress controllers
- [ ] Configure network policies
- [ ] Set up disaster recovery

## 🔧 Monitoring & Observability

### Health Checks
- Individual service health endpoints
- Database connectivity checks  
- Redis connectivity checks
- Dependency service checks
- Memory and CPU usage monitoring

### Logging
- Structured JSON logging with Winston
- Correlation IDs for request tracing
- Error tracking and alerting
- Performance metrics logging
- Security event logging

### Metrics
- Prometheus metrics collection
- Grafana dashboards
- Custom business metrics
- Infrastructure monitoring
- Alert manager integration

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards
- TypeScript strict mode enabled
- ESLint + Prettier for code formatting
- Jest for testing with 90%+ coverage
- Conventional commits for changelog generation
- Comprehensive JSDoc documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 📞 Support

- **Email**: omidrahmati2000@gmail.com

---

**Built with ❤️ by Omid Rahmati**

*TUG MyFuel - Powering the future of fleet management*