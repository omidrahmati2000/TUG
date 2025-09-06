# TUG MyFuel Admin Portal

A modern, responsive React TypeScript admin dashboard for the TUG MyFuel system. Built with cutting-edge technologies and best practices for managing fuel card organizations, users, transactions, and more.

## 🚀 Features

### Core Functionality
- **Authentication System**: Secure login with JWT tokens and role-based access control
- **Dashboard**: Real-time statistics, charts, and analytics with beautiful visualizations
- **Organizations Management**: Complete CRUD operations for managing fuel card organizations
- **User Management**: User roles, permissions, and account management (placeholder)
- **Cards Management**: Fuel card lifecycle management (placeholder)
- **Transactions**: Transaction monitoring, filtering, and reporting (placeholder)
- **Reports & Analytics**: Advanced reporting and data visualization (placeholder)

### UI/UX Features
- **Modern Design**: Beautiful, responsive interface using shadcn/ui components
- **Dark/Light Mode**: Full theme support with system preference detection (ready to implement)
- **Mobile Responsive**: Optimized for all screen sizes
- **Animations**: Smooth transitions using Framer Motion
- **Loading States**: Elegant loading indicators and skeleton screens
- **Toast Notifications**: Real-time user feedback for actions
- **Error Handling**: Comprehensive error boundaries and user feedback

### Technical Features
- **TypeScript**: Full type safety throughout the application
- **Modern React**: Hooks, Context API, and functional components
- **State Management**: React Query for server state and Context for client state
- **API Layer**: Comprehensive service layer with interceptors and error handling
- **Form Validation**: Schema validation using Zod and React Hook Form
- **Routing**: Protected routes with role-based access control
- **Performance**: Optimized with code splitting and lazy loading (ready to implement)

## 🛠 Technology Stack

### Frontend Framework
- **React 18**: Latest React with concurrent features
- **TypeScript 5.7**: Full type safety and modern JavaScript features
- **Vite 6**: Fast build tool and development server

### UI Libraries
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Modern, accessible component library
- **Radix UI**: Headless component primitives
- **Framer Motion**: Animation library
- **Lucide React**: Beautiful SVG icons
- **React Hook Form**: Performant form handling
- **Zod**: Schema validation

### Data & State Management
- **TanStack React Query**: Server state management
- **Zustand**: Lightweight client state management (ready to implement)
- **React Router DOM**: Client-side routing
- **Axios**: HTTP client with interceptors

### Charts & Visualization
- **Recharts**: React charting library
- **Chart.js**: Flexible charting
- **Date-fns**: Date utilities

### Development Tools
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Vitest**: Unit testing framework
- **TypeScript**: Static type checking

## 📦 Installation

### Prerequisites
- Node.js 22.0.0 or higher
- npm 10.0.0 or higher

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd TUG/apps/frontend/admin-portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api/v1
   VITE_APP_NAME=TUG MyFuel Admin
   VITE_APP_VERSION=1.0.0
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 🔐 Authentication

### Demo Credentials

The application includes demo authentication with the following credentials:

#### System Administrator
- **Email**: `admin@tug-fuel.com`
- **Password**: `Admin@123`
- **Permissions**: Full system access

#### Organization Administrator  
- **Email**: `admin@parslogistics.ir`
- **Password**: `Pars@2024`
- **Permissions**: Organization-specific access

### Authentication Flow
1. User enters credentials on login page
2. System validates against demo credentials (replace with API call)
3. JWT token stored in localStorage
4. User redirected to dashboard with role-based permissions
5. Token automatically included in all API requests
6. Auto-logout on token expiration

## 🏗 Project Structure

```
src/
├── components/          # Reusable components
│   ├── layout/         # Layout components (Sidebar, Header)
│   ├── organizations/  # Organization-specific components
│   ├── routing/        # Route configuration
│   └── ui/            # Base UI components (shadcn/ui)
├── contexts/          # React contexts
│   ├── AuthContext.tsx        # Authentication state
│   ├── ThemeContext.tsx       # Theme management
│   └── LoadingContext.tsx     # Global loading state
├── lib/               # Utility libraries
│   └── utils.ts       # Helper functions
├── pages/             # Page components
│   ├── Dashboard.tsx  # Main dashboard
│   ├── Login.tsx      # Authentication page
│   └── Organizations.tsx  # Organizations management
├── services/          # API services
│   ├── api.client.ts  # HTTP client configuration
│   ├── auth.service.ts        # Authentication API
│   ├── organization.service.ts # Organizations API
│   ├── cards.service.ts       # Cards API
│   ├── transactions.service.ts # Transactions API
│   └── users.service.ts       # Users API
├── styles/            # Global styles
├── types/             # TypeScript type definitions
└── utils/             # Utility functions
```

## 🎨 UI Components

### Base Components (shadcn/ui)
- Button, Input, Card, Table, Dialog, Badge
- Form components with validation
- Loading states and skeletons
- Toast notifications

### Layout Components
- **Sidebar**: Collapsible navigation with role-based menu items
- **Header**: User info, theme toggle, notifications, search
- **MainLayout**: Responsive layout container

### Feature Components
- **OrganizationForm**: Comprehensive organization creation/editing
- **Dashboard Charts**: Statistics visualization
- **Data Tables**: Sortable, filterable tables with pagination

## 🔧 API Integration

### Service Architecture
- **Centralized HTTP Client**: Axios with interceptors
- **Service Layer**: Dedicated services for each entity
- **Type Safety**: Full TypeScript coverage
- **Error Handling**: Global error handling with user feedback
- **Request/Response Transforms**: Automatic data transformation

### Available Services
- **authService**: Authentication and user management
- **organizationService**: Organization CRUD and balance operations
- **cardsService**: Card lifecycle management
- **transactionsService**: Transaction processing and monitoring
- **usersService**: User management and permissions

### API Client Features
- Automatic token injection
- Response/request interceptors
- File upload/download support
- Centralized error handling
- TypeScript-first design

## 🎯 Usage Examples

### Using Organizations Service
```typescript
import { organizationService } from '@/services';

// Get organizations with pagination
const organizations = await organizationService.getOrganizations({
  page: 1,
  limit: 10,
  status: OrganizationStatus.ACTIVE
});

// Create new organization
const newOrg = await organizationService.createOrganization({
  name: 'New Organization',
  email: 'contact@neworg.com',
  // ... other fields
});
```

### Using React Query with Services
```typescript
import { useQuery } from '@tanstack/react-query';
import { organizationService } from '@/services';

function OrganizationsList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => organizationService.getOrganizations()
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading organizations</div>;
  
  return (
    <div>
      {data?.items.map(org => (
        <div key={org.id}>{org.name}</div>
      ))}
    </div>
  );
}
```

## 🧪 Development

### Available Scripts
- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Run ESLint
- `npm run lint:fix`: Fix ESLint issues
- `npm run type-check`: Run TypeScript checks
- `npm run test`: Run unit tests
- `npm run format`: Format code with Prettier

### Development Guidelines
1. **TypeScript First**: All components and utilities should be fully typed
2. **Component Structure**: Use functional components with hooks
3. **State Management**: Use React Query for server state, Context for client state
4. **Styling**: Use Tailwind CSS classes, avoid custom CSS
5. **Error Handling**: Always handle loading and error states
6. **Accessibility**: Follow WCAG guidelines, use semantic HTML

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Environment Variables
- `VITE_API_BASE_URL`: Backend API base URL
- `VITE_APP_NAME`: Application name
- `VITE_APP_VERSION`: Application version

### Build Output
- Static files generated in `dist/` directory
- Optimized for modern browsers
- Code splitting and lazy loading ready

## 📋 TODO / Future Enhancements

### High Priority
- [ ] Implement remaining page components (Users, Cards, Transactions)
- [ ] Add real API integration (replace mock authentication)
- [ ] Implement Persian/English language switching
- [ ] Add comprehensive unit tests

### Medium Priority  
- [ ] Dark mode implementation
- [ ] Advanced filtering and search
- [ ] Export functionality for all entities
- [ ] Real-time notifications with WebSockets
- [ ] Advanced analytics and reporting

### Low Priority
- [ ] PWA features (offline support)
- [ ] Performance optimizations (code splitting)
- [ ] Advanced accessibility features
- [ ] Mobile app using React Native (future consideration)

## 🐛 Known Issues

- Some placeholder pages show \"under development\" messages
- Mock authentication needs replacement with real API
- Charts need real data integration
- Some TypeScript paths may need adjustment based on build configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the UNLICENSED License - see the package.json file for details.

## 🙋‍♂️ Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation in the `/docs` directory (if available)

---

**Built with ❤️ by the TUG Development Team**