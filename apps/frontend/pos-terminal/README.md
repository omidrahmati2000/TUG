# TUG MyFuel POS Terminal

A comprehensive Point-of-Sale (POS) terminal application for gas stations, built with React, TypeScript, and Tailwind CSS. This application provides a touch-optimized interface for fuel transactions, reporting, and station management.

## 🌟 Features

### 🔐 Authentication System
- **Multi-method Login**: API key, operator credentials, or QR code
- **Session Management**: Auto-logout, session persistence
- **Security**: Secure token handling and API key validation

### 💳 Transaction Processing
- **Card Validation**: Real-time card verification with balance checking
- **Multi-fuel Support**: Gasoline, Diesel, and CNG with dynamic pricing
- **Flexible Input**: Amount-based or quantity-based transactions
- **Real-time Processing**: Live status updates with progress indicators

### 📱 Touch-Optimized Interface
- **Large Buttons**: Designed for touch screens and tablets
- **High Contrast**: Optimized for outdoor visibility
- **Landscape Mode**: Tablet/kiosk orientation optimized
- **Responsive Design**: Works on desktop, tablet, and mobile

### 🔍 Card Scanner
- **QR Code Support**: Scan QR codes from fuel cards
- **Barcode Scanner**: Traditional barcode scanning
- **Manual Entry**: Fallback for manual card number input
- **Camera Integration**: Uses device camera with flashlight control

### 🧾 Receipt System
- **Professional Receipts**: Branded receipt generation
- **Multiple Formats**: Print, download, email, share options
- **QR Tracking**: QR codes for transaction tracking
- **Multi-language**: Persian and English receipt templates

### 📊 Reporting & Analytics
- **Daily Reports**: Transaction summaries by day
- **Shift Management**: Operator shift tracking and reports
- **Fuel Analytics**: Breakdown by fuel type and time
- **Visual Charts**: Hourly transaction charts and trends

### 🔄 Offline Mode
- **Offline Transactions**: Queue transactions when offline
- **Auto-sync**: Automatic synchronization when connection restored
- **Data Persistence**: Local storage for reliability
- **Conflict Resolution**: Handle sync conflicts gracefully

### ⌨️ Keyboard Shortcuts
- **F1**: New Transaction
- **F2**: Open Scanner
- **F3**: Reports
- **F4**: Settings
- **F9**: Emergency Stop
- **F11**: Toggle Fullscreen
- **Alt+L**: Logout

### 🔊 Sound Feedback
- **Transaction Sounds**: Success, error, warning sounds
- **Button Clicks**: Tactile audio feedback
- **Scan Sounds**: Audio confirmation for scans
- **Volume Control**: Enable/disable sound system

### ⚡ Performance Features
- **Fast Loading**: Optimized bundle size and caching
- **Real-time Updates**: WebSocket-like status updates
- **Memory Management**: Efficient transaction history handling
- **Background Sync**: Non-blocking offline sync

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 8+
- TUG API Gateway running on `localhost:8080`

### Installation

1. **Install Dependencies**
   ```bash
   cd apps/frontend/pos-terminal
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Access the Application**
   Open http://localhost:3200 in your browser

### Production Build

```bash
npm run build
npm run preview
```

## 🏗️ Architecture

### Component Structure
```
src/
├── components/
│   ├── auth/              # Authentication components
│   ├── transaction/       # Transaction processing
│   ├── receipt/           # Receipt generation
│   ├── scanner/           # Card scanner
│   ├── reports/           # Analytics and reports
│   ├── settings/          # Configuration
│   └── ui/                # Reusable UI components
├── services/
│   ├── api.ts            # API communication
│   ├── storage.ts        # Local storage management
│   └── offline.ts        # Offline functionality
├── types/                # TypeScript definitions
├── constants/            # Application constants
├── hooks/                # Custom React hooks
└── utils/                # Utility functions
```

### State Management
- **React Hooks**: Local component state
- **Context API**: Global app state
- **Local Storage**: Persistent data
- **Session Storage**: Temporary data

### API Integration
- **RESTful APIs**: Standard HTTP requests
- **Error Handling**: Comprehensive error management
- **Retry Logic**: Automatic retry for failed requests
- **Caching**: Smart response caching

## 🔧 Configuration

### Environment Variables
```bash
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_ENABLE_SOUND=true
VITE_AUTO_LOGOUT_MINUTES=30
VITE_OFFLINE_SYNC_INTERVAL=5
VITE_MAX_TRANSACTION_AMOUNT=5000000
VITE_MAX_FUEL_QUANTITY=200
```

### API Endpoints
- `POST /auth/station-login` - Station authentication
- `POST /auth/operator-login` - Operator authentication
- `POST /cards/validate` - Card validation
- `POST /transactions/process` - Transaction processing
- `GET /reports/daily` - Daily reports
- `POST /shifts/start` - Start shift
- `POST /shifts/end` - End shift

### Fuel Types Configuration
Edit `src/constants/index.ts` to modify fuel types:
```typescript
export const FUEL_TYPES = [
  {
    id: 'gasoline',
    name: 'بنزین',
    nameEn: 'Gasoline',
    code: 'GAS',
    unitPrice: 15000,
    color: '#ef4444',
    icon: '⛽',
    available: true
  },
  // Add more fuel types...
];
```

## 📱 Usage Guide

### 1. Station Login
- Choose login method (API Key, Operator, or QR)
- Enter credentials
- System validates and creates session

### 2. Processing Transactions
- Enter card number or scan card
- Select fuel type
- Choose amount or quantity input mode
- Confirm transaction details
- Process payment

### 3. Managing Shifts
- Start shift (operator login required)
- Monitor transactions during shift
- End shift to generate reports

### 4. Generating Reports
- View daily transaction summaries
- Export reports in various formats
- Monitor fuel sales analytics

### 5. Offline Operations
- System automatically detects network status
- Transactions queued when offline
- Auto-sync when connection restored

## 🛠️ Development

### Adding New Components
```bash
# Create new component
mkdir src/components/new-feature
touch src/components/new-feature/NewFeature.tsx
touch src/components/new-feature/index.ts
```

### Testing
```bash
npm run test           # Run tests
npm run test:watch     # Watch mode
npm run test:coverage  # Coverage report
```

### Linting & Formatting
```bash
npm run lint           # ESLint
npm run lint:fix       # Fix lint issues
npm run format         # Prettier formatting
```

### Type Checking
```bash
npm run type-check     # TypeScript validation
```

## 🎨 Customization

### Theming
Modify `tailwind.config.js` for custom themes:
```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          900: '#1e3a8a',
        }
      }
    }
  }
}
```

### Adding Languages
1. Add translations to `src/constants/index.ts`
2. Update language selector in settings
3. Implement i18n context provider

### Custom Fuel Types
1. Update `FUEL_TYPES` in constants
2. Add corresponding icons and colors
3. Update API to handle new fuel types

## 📋 Troubleshooting

### Common Issues

**1. Camera Access Denied**
- Enable camera permissions in browser settings
- Use HTTPS for production deployment
- Check camera availability in system

**2. API Connection Errors**
- Verify API gateway is running
- Check network connectivity
- Validate API endpoints in .env

**3. Touch Issues on Mobile**
- Ensure viewport meta tag is configured
- Test touch targets are minimum 44px
- Verify touch events aren't blocked

**4. Sound Not Working**
- Check browser sound permissions
- Verify sound files exist in public/sounds/
- Test with user interaction (browsers block autoplay)

### Performance Issues

**1. Slow Loading**
- Check bundle size with `npm run analyze`
- Implement code splitting for large features
- Optimize images and assets

**2. Memory Leaks**
- Monitor component unmounting
- Check for uncleared intervals/timeouts
- Profile memory usage in DevTools

## 🚀 Deployment

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 3200
CMD ["npm", "run", "preview"]
```

### Nginx Configuration
```nginx
server {
    listen 80;
    server_name pos-terminal.example.com;
    
    location / {
        root /var/www/pos-terminal;
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://api-gateway:8080;
    }
}
```

### Environment-Specific Builds
```bash
# Production build
npm run build

# Staging build
npm run build:staging

# Development build
npm run build:dev
```

## 📝 License

This project is proprietary software developed for TUG MyFuel system.

## 🤝 Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Test on actual touch devices
5. Consider offline scenarios

## 📞 Support

For technical support and issues:
- Email: support@tugmyfuel.com
- Documentation: Internal Wiki
- Emergency: Contact system administrator

---

**Version**: 1.0.0  
**Last Updated**: September 2024  
**Minimum Browser**: Chrome 90+, Safari 14+, Firefox 90+