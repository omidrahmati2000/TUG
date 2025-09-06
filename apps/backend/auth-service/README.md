# Auth Service

NestJS-based authentication and authorization service for the TUG MyFuel system.

## Overview

The Auth Service handles user authentication, authorization, role-based access control, and JWT token management for the entire TUG ecosystem.

## Features

- **User Authentication**: JWT-based authentication system
- **Role-Based Access Control (RBAC)**: Support for multiple user roles and permissions
- **User Management**: CRUD operations for user accounts
- **Permission System**: Fine-grained permission control
- **Session Management**: Token validation and refresh capabilities
- **Security Features**: Password hashing, rate limiting, and security headers

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Validation**: Class-validator for request validation
- **Documentation**: Swagger/OpenAPI

## Environment Variables

```bash
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=auth_user
DATABASE_PASSWORD=auth_password
DATABASE_NAME=tug_auth

# JWT Configuration
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Service Configuration
PORT=3002
NODE_ENV=development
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

# Seed database with initial data
npm run seed

# Run tests
npm run test
```

## API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/register` - User registration (admin only)

### Users
- `GET /users` - Get all users (admin only)
- `GET /users/:id` - Get user by ID
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user (admin only)

### Roles & Permissions
- `GET /roles` - Get all roles
- `POST /roles` - Create new role
- `GET /permissions` - Get all permissions

## Database Schema

The service manages the following entities:
- **Users**: User accounts and profiles
- **Roles**: User roles (admin, manager, employee, etc.)
- **Permissions**: Granular permissions
- **PetrolStations**: Associated petrol station data

## Docker

```bash
# Build image
docker build -t tug-auth-service .

# Run container
docker run -p 3002:3002 tug-auth-service
```

## Testing

```bash
# Unit tests
npm run test

# Integration tests  
npm run test:integration

# Test coverage
npm run test:coverage
```

## Security Considerations

- All passwords are hashed using bcrypt
- JWT tokens have configurable expiration
- Rate limiting is applied to authentication endpoints
- Input validation on all endpoints
- CORS and security headers configured

## Development Team

TUG Development Team

## License

UNLICENSED - Internal use only