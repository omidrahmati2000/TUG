import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User, LoginRequest } from "@/types/api.types";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<boolean>;
  logout: () => void;
  refreshToken: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing token and user data on mount
    const token = localStorage.getItem("accessToken");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        console.error("Failed to parse user data:", error);
        // Clear invalid data
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
      }
    }

    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginRequest): Promise<boolean> => {
    try {
      setIsLoading(true);

      // For demo purposes, accept specific demo credentials
      const demoCredentials = [
        {
          email: "admin@tug-fuel.com",
          password: "Admin@123",
          role: "SUPER_ADMIN",
        },
        {
          email: "admin@parslogistics.ir",
          password: "Pars@2024",
          role: "ORGANIZATION_ADMIN",
        },
      ];

      const demoUser = demoCredentials.find(
        (cred) =>
          cred.email === credentials.email &&
          cred.password === credentials.password,
      );

      if (demoUser) {
        const mockUser: User = {
          id: `user_${Date.now()}`,
          email: credentials.email,
          firstName:
            demoUser.role === "SUPER_ADMIN" ? "System" : "Organization",
          lastName: demoUser.role === "SUPER_ADMIN" ? "Administrator" : "Admin",
          fullName:
            demoUser.role === "SUPER_ADMIN"
              ? "System Administrator"
              : "Organization Admin",
          role: demoUser.role as any,
          permissions:
            demoUser.role === "SUPER_ADMIN"
              ? ["all"]
              : ["organization:manage", "cards:view", "transactions:view"],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setUser(mockUser);
        localStorage.setItem("accessToken", `mock-token-${Date.now()}`);
        localStorage.setItem("user", JSON.stringify(mockUser));

        if (credentials.rememberMe) {
          localStorage.setItem("rememberMe", "true");
        }

        return true;
      }

      // If no demo credentials match, return false
      return false;
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("rememberMe");
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      // TODO: Implement token refresh
      return true;
    } catch (error) {
      console.error("Token refresh failed:", error);
      logout();
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    refreshToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
