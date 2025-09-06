// Enhanced Station Login Component with Multiple Authentication Methods

import React, { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Key,
  User,
  Building,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Scan,
  Keyboard,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AuthSession } from "../../types";
import { VALIDATION_RULES } from "../../constants";
import apiService from "../../services/api";
import storageService from "../../services/storage";
import { mockAuthSession, mockStationInfo } from "../../data/mockData";

// Validation schemas
const apiKeySchema = z.object({
  apiKey: z
    .string()
    .min(
      VALIDATION_RULES.API_KEY.minLength,
      "API Key must be at least 32 characters",
    )
    .max(
      VALIDATION_RULES.API_KEY.maxLength,
      "API Key must not exceed 64 characters",
    )
    .regex(
      VALIDATION_RULES.API_KEY.pattern,
      "API Key contains invalid characters",
    ),
});

const operatorLoginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  stationCode: z.string().min(3, "Station code must be at least 3 characters"),
});

interface EnhancedStationLoginProps {
  onLogin: (session: AuthSession) => void;
}

type LoginMethod = "apiKey" | "operator" | "qr";

const EnhancedStationLogin: React.FC<EnhancedStationLoginProps> = ({
  onLogin,
}) => {
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("apiKey");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastLoginSession, setLastLoginSession] = useState<AuthSession | null>(
    null,
  );

  // API Key form
  const apiKeyForm = useForm({
    resolver: zodResolver(apiKeySchema),
    defaultValues: { apiKey: "" },
  });

  // Operator login form
  const operatorForm = useForm({
    resolver: zodResolver(operatorLoginSchema),
    defaultValues: {
      username: "",
      password: "",
      stationCode: "",
    },
  });

  useEffect(() => {
    // Check for saved session
    const savedSession = storageService.getAuthSession();
    if (savedSession && savedSession.isAuthenticated) {
      setLastLoginSession(savedSession);
    }

    // Handle keyboard shortcuts
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey) {
        switch (event.key) {
          case "1":
            setLoginMethod("apiKey");
            break;
          case "2":
            setLoginMethod("operator");
            break;
          case "3":
            setLoginMethod("qr");
            break;
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleApiKeyLogin = async (data: { apiKey: string }) => {
    setIsLoading(true);
    try {
      // Mock authentication - simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock validation - accept any key with at least 10 characters
      if (data.apiKey.length >= 10) {
        const session: AuthSession = {
          apiKey: data.apiKey,
          stationInfo: mockStationInfo,
          shiftStartTime: new Date(),
          isAuthenticated: true,
        };

        storageService.saveAuthSession(session);
        apiService.updateAuthSession(session);
        toast.success("Login successful", { duration: 3000 });
        onLogin(session);
      } else {
        toast.error("Invalid API key - must be at least 10 characters");
      }
    } catch (error) {
      toast.error("Connection error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOperatorLogin = async (data: {
    username: string;
    password: string;
    stationCode: string;
  }) => {
    setIsLoading(true);
    try {
      // Mock authentication - simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock validation - accept demo credentials
      if (
        data.username === "demo" &&
        data.password === "demo123" &&
        data.stationCode === "CFS001"
      ) {
        const session: AuthSession = {
          ...mockAuthSession,
          operatorId: "op_demo",
          operatorName: data.username,
        };

        storageService.saveAuthSession(session);
        toast.success(`Welcome ${data.username}`, { duration: 3000 });
        onLogin(session);
      } else {
        toast.error(
          "Invalid credentials - try demo/demo123 with station CFS001",
        );
      }
    } catch (error) {
      toast.error("Connection error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQRLogin = () => {
    toast.info("Please scan the QR Code", { duration: 5000 });
    // Simulate QR scanner - in real implementation, this would open camera
    setTimeout(() => {
      // Mock QR data
      const mockApiKey =
        "mock_api_key_" + Math.random().toString(36).substr(2, 9);
      handleApiKeyLogin({ apiKey: mockApiKey });
    }, 3000);
  };

  const handleResumeSession = () => {
    if (lastLoginSession) {
      apiService.updateAuthSession(lastLoginSession);
      onLogin(lastLoginSession);
      toast.success("Resuming previous session");
    }
  };

  const clearSavedSession = () => {
    storageService.clearAuthSession();
    setLastLoginSession(null);
    toast.success("Saved session cleared");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-2xl mb-4">
            <Building className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            TUG Fuel POS System
          </h1>
          <p className="text-blue-200 text-lg">
            TUG MyFuel Point of Sale Terminal
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex">
            {/* Left Panel - Login Methods */}
            <div className="w-1/3 bg-gray-50 p-6 border-r">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
                Login Method
              </h3>

              <div className="space-y-3">
                <button
                  onClick={() => setLoginMethod("apiKey")}
                  className={`w-full flex items-center space-x-3 space-x-reverse p-4 rounded-lg text-right transition-all ${
                    loginMethod === "apiKey"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Key className="w-5 h-5" />
                  <div>
                    <div className="font-medium">API Key</div>
                    <div className="text-sm opacity-75">Alt+1</div>
                  </div>
                </button>

                <button
                  onClick={() => setLoginMethod("operator")}
                  className={`w-full flex items-center space-x-3 space-x-reverse p-4 rounded-lg text-right transition-all ${
                    loginMethod === "operator"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <User className="w-5 h-5" />
                  <div>
                    <div className="font-medium">Station Operator</div>
                    <div className="text-sm opacity-75">Alt+2</div>
                  </div>
                </button>

                <button
                  onClick={() => setLoginMethod("qr")}
                  className={`w-full flex items-center space-x-3 space-x-reverse p-4 rounded-lg text-right transition-all ${
                    loginMethod === "qr"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Scan className="w-5 h-5" />
                  <div>
                    <div className="font-medium">QR Code</div>
                    <div className="text-sm opacity-75">Alt+3</div>
                  </div>
                </button>
              </div>

              {/* Resume Session */}
              {lastLoginSession && (
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircle className="w-5 h-5 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-800">
                      Previous Session
                    </span>
                  </div>
                  <p className="text-xs text-yellow-700 mb-3">
                    {lastLoginSession.stationInfo.name}
                  </p>
                  <div className="flex space-x-2 space-x-reverse">
                    <button
                      onClick={handleResumeSession}
                      className="flex-1 bg-yellow-600 text-white px-3 py-2 text-sm rounded hover:bg-yellow-700 transition-colors"
                    >
                      Continue
                    </button>
                    <button
                      onClick={clearSavedSession}
                      className="px-3 py-2 text-sm text-yellow-600 hover:bg-yellow-100 rounded transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Panel - Login Form */}
            <div className="w-2/3 p-8">
              {loginMethod === "apiKey" && (
                <form
                  onSubmit={apiKeyForm.handleSubmit(handleApiKeyLogin)}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      API Key Login
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Enter your station API key
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          API Key
                        </label>
                        <input
                          {...apiKeyForm.register("apiKey")}
                          type="password"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-lg font-mono"
                          placeholder="Enter API key..."
                          dir="ltr"
                        />
                        {apiKeyForm.formState.errors.apiKey && (
                          <p className="text-red-600 text-sm mt-1">
                            {apiKeyForm.formState.errors.apiKey.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 space-x-reverse"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Key className="w-5 h-5" />
                    )}
                    <span>{isLoading ? "Verifying..." : "Login"}</span>
                  </button>
                </form>
              )}

              {loginMethod === "operator" && (
                <form
                  onSubmit={operatorForm.handleSubmit(handleOperatorLogin)}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      Operator Login
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Enter your username and password
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Username
                        </label>
                        <input
                          {...operatorForm.register("username")}
                          type="text"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-lg"
                          placeholder="Username..."
                        />
                        {operatorForm.formState.errors.username && (
                          <p className="text-red-600 text-sm mt-1">
                            {operatorForm.formState.errors.username.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            {...operatorForm.register("password")}
                            type={showPassword ? "text" : "password"}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-lg pl-12"
                            placeholder="Password..."
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? (
                              <EyeOff className="w-5 h-5" />
                            ) : (
                              <Eye className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                        {operatorForm.formState.errors.password && (
                          <p className="text-red-600 text-sm mt-1">
                            {operatorForm.formState.errors.password.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Station Code
                        </label>
                        <input
                          {...operatorForm.register("stationCode")}
                          type="text"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent text-lg"
                          placeholder="Station code..."
                          dir="ltr"
                        />
                        {operatorForm.formState.errors.stationCode && (
                          <p className="text-red-600 text-sm mt-1">
                            {operatorForm.formState.errors.stationCode.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 space-x-reverse"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                    <span>{isLoading ? "Verifying..." : "Login"}</span>
                  </button>
                </form>
              )}

              {loginMethod === "qr" && (
                <div className="text-center space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      QR Code Login
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Scan your station QR code
                    </p>
                  </div>

                  <div className="bg-gray-100 rounded-lg p-12 border-2 border-dashed border-gray-300">
                    <Scan className="w-24 h-24 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-6">
                      Camera ready for scanning
                    </p>

                    <button
                      onClick={handleQRLogin}
                      disabled={isLoading}
                      className="bg-blue-600 text-white py-3 px-8 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 space-x-reverse mx-auto"
                    >
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Scan className="w-5 h-5" />
                      )}
                      <span>{isLoading ? "Scanning..." : "Start Scan"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-8 py-4 border-t">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="flex items-center space-x-1 space-x-reverse">
                  <Keyboard className="w-4 h-4" />
                  <span>Keyboard shortcuts enabled</span>
                </div>
              </div>
              <div>Version 1.0.0 - TUG MyFuel POS Terminal</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedStationLogin;
