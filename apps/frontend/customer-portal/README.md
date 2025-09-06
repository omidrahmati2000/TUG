# Customer Portal

React-based customer portal for the TUG MyFuel system.

## Overview

The Customer Portal provides a user-friendly interface for fuel card holders to manage their accounts, view transactions, and monitor usage.

## Features

- **Dashboard**: Overview of account status and recent activity
- **Transaction History**: View and search fuel transactions
- **Card Management**: View card details and status
- **Usage Tracking**: Monitor daily, weekly, and monthly usage
- **Balance Monitoring**: Track available balance and limits
- **Profile Management**: Update personal information
- **Notifications**: Important account alerts and messages
- **Mobile Responsive**: Optimized for mobile and desktop

## Technology Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: TailwindCSS with custom components
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Forms**: React Hook Form with Zod validation
- **Charts**: Chart.js with react-chartjs-2
- **Icons**: Lucide React
- **PDF Generation**: jsPDF and html2canvas

## Environment Variables

```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3001
VITE_API_VERSION=v1

# Authentication
VITE_AUTH_TOKEN_KEY=tug_customer_token

# Feature Flags
VITE_ENABLE_NOTIFICATIONS=true
VITE_ENABLE_ANALYTICS=true

# Environment
VITE_NODE_ENV=development
```

## Installation

```bash
npm install
```

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Type checking
npm run type-check
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (buttons, inputs, etc.)
│   ├── layout/         # Layout components (header, sidebar, etc.)
│   └── common/         # Common business components
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── services/           # API service functions
├── stores/             # Zustand stores
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── assets/             # Static assets (images, icons, etc.)
```

## Key Features

### Dashboard
- Account overview with key metrics
- Recent transaction summary
- Balance and usage indicators
- Quick action buttons

### Transaction Management
- Searchable transaction history
- Transaction filtering and sorting
- Export transactions to PDF/CSV
- Transaction details with receipts

### Card Management
- Card status monitoring
- Usage limit tracking
- Block/unblock requests
- PIN change requests

### Profile Management
- Personal information updates
- Contact preferences
- Security settings
- Account notifications

## API Integration

The portal integrates with the TUG API Gateway:

- **Authentication**: JWT-based authentication
- **Real-time Updates**: Automatic data refresh
- **Error Handling**: User-friendly error messages
- **Offline Support**: Basic offline functionality
- **Caching**: Intelligent data caching with React Query

## Build and Deployment

```bash
# Build for production
npm run build

# Test production build locally
npm run preview

# Build with production optimizations
npm run build:production
```

### Docker

```bash
# Build Docker image
docker build -t tug-customer-portal .

# Run container
docker run -p 3100:80 tug-customer-portal
```

## Testing

```bash
# Unit tests
npm run test

# Component tests with UI
npm run test:ui

# Test coverage
npm run test:coverage

# E2E tests (if available)
npm run test:e2e
```

## Code Quality

- **ESLint**: Code linting with TypeScript support
- **Prettier**: Code formatting
- **TypeScript**: Full type safety
- **Vitest**: Fast unit testing
- **Husky**: Pre-commit hooks

## Performance Optimizations

- **Code Splitting**: Route-based code splitting
- **Lazy Loading**: Component lazy loading
- **Image Optimization**: Optimized image loading
- **Bundle Analysis**: Webpack bundle analyzer
- **PWA Support**: Progressive Web App features

## Browser Support

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

## Accessibility

- WCAG 2.1 AA compliance
- Screen reader support
- Keyboard navigation
- High contrast mode support
- Focus management

## Security Features

- JWT token management
- XSS protection
- CSRF protection
- Secure cookie handling
- Input sanitization

## Development Team

TUG Development Team

## License

UNLICENSED - Internal use only