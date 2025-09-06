import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { appConfig } from "@/config/app.config";
import { AppRoutes } from "@/components/routing/AppRoutes";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LoadingProvider } from "@/contexts/LoadingContext";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import "@/styles/globals.css";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: appConfig.data.cache.defaultTtl,
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: false,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <LoadingProvider>
              <Router>
                <div className="min-h-screen bg-background text-foreground">
                  <AppRoutes />

                  {/* Global toast notifications */}
                  <Toaster
                    position={appConfig.ui.notifications.position}
                    toastOptions={{
                      duration: appConfig.ui.notifications.duration,
                      style: {
                        background: "hsl(var(--background))",
                        color: "hsl(var(--foreground))",
                        border: "1px solid hsl(var(--border))",
                      },
                      success: {
                        iconTheme: {
                          primary: "hsl(var(--success-500))",
                          secondary: "white",
                        },
                      },
                      error: {
                        iconTheme: {
                          primary: "hsl(var(--danger-500))",
                          secondary: "white",
                        },
                      },
                    }}
                  />
                </div>
              </Router>
            </LoadingProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
