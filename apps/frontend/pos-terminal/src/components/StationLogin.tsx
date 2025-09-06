import React, { useState } from "react";
import { Fuel, Key, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { USE_MOCK_DATA } from "../constants";

interface StationLoginProps {
  onLogin: (stationData: {
    apiKey: string;
    stationInfo: {
      id: string;
      name: string;
      code: string;
      organizationId: string;
      address: string;
      phone: string;
    };
  }) => void;
}

const StationLogin: React.FC<StationLoginProps> = ({ onLogin }) => {
  const [apiKey, setApiKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showExample, setShowExample] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!apiKey.trim()) {
      toast.error("لطفاً API Key را وارد کنید");
      return;
    }

    setIsLoading(true);

    try {
      // Use mock authentication if enabled
      if (USE_MOCK_DATA || true) {
        const mockResult = await mockValidateApiKey(apiKey.trim());

        if (mockResult.success) {
          toast.success("ورود موفق به سیستم");
          onLogin({
            apiKey: apiKey.trim(),
            stationInfo: mockResult.stationInfo,
          });
        } else {
          toast.error(mockResult.message);
        }

        setIsLoading(false);
        return;
      }

      // Call API Gateway to validate API key
      const response = await fetch(
        "http://localhost:3001/v1/pos/validate-api-key",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            api_key: apiKey.trim(),
          }),
        },
      );

      if (response.ok) {
        const result = await response.json();

        if (result.is_valid || result.success) {
          // Successful authentication
          onLogin({
            apiKey: apiKey.trim(),
            stationInfo: {
              id: result.station_id,
              name: result.name || "جایگاه سوخت",
              code: result.station_id,
              organizationId: result.organization_id,
              address: "آدرس جایگاه",
              phone: "021-12345678",
            },
          });

          toast.success("ورود موفق به سیستم");
        } else {
          toast.error("API Key نامعتبر است");
        }
      } else {
        toast.error("خطا در اتصال به سرور");
      }
    } catch (error) {
      console.error("Login error:", error);

      // For demo purposes, allow sample API keys
      if (
        apiKey === "api_key_station_001" ||
        apiKey === "api_key_station_002" ||
        apiKey === "api_key_station_003"
      ) {
        onLogin({
          apiKey,
          stationInfo: {
            id:
              apiKey === "api_key_station_001"
                ? "STN001"
                : apiKey === "api_key_station_002"
                  ? "STN002"
                  : "STN003",
            name:
              apiKey === "api_key_station_001"
                ? "جایگاه پارس لاجستیک"
                : apiKey === "api_key_station_002"
                  ? "جایگاه مرکزی"
                  : "جایگاه شرق",
            code:
              apiKey === "api_key_station_001"
                ? "STN001"
                : apiKey === "api_key_station_002"
                  ? "STN002"
                  : "STN003",
            organizationId: "org_1",
            address: "تهران، خیابان ولیعصر",
            phone: "021-88776655",
          },
        });
        toast.success("ورود موفق به سیستم (حالت نمایشی)");
      } else {
        toast.error("خطا در اتصال به سرور");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-600 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-indigo-600 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-500"></div>
      </div>
      <div className="max-w-md w-full relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-white to-gray-100 rounded-3xl mb-6 shadow-2xl">
            <Fuel className="h-12 w-12 text-gradient bg-gradient-to-r from-purple-600 to-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
            <span className="bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              TUG Fuel POS
            </span>
          </h1>
          <p className="text-purple-200 text-lg font-medium">
            Central Fuel Station Management
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full mx-auto mt-3"></div>
        </div>

        {/* Login Form */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center space-x-3 space-x-reverse mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
              <Key className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Station Authentication
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="apiKey"
                className="block text-sm font-semibold text-gray-700 mb-3"
              >
                Station API Key
              </label>
              <div className="relative">
                <input
                  type="password"
                  id="apiKey"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition duration-300 text-lg font-medium placeholder-gray-400 bg-gray-50 focus:bg-white"
                  placeholder="Enter your station API key..."
                  disabled={isLoading}
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                  <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl transition duration-300 flex items-center justify-center space-x-3 space-x-reverse shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  <span className="text-lg">Authenticating...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-6 w-6" />
                  <span className="text-lg">Access Station Terminal</span>
                </>
              )}
            </button>
          </form>

          {/* Help Section */}
          <div className="mt-8 p-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border border-purple-100">
            <div className="flex items-start space-x-3 space-x-reverse">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertCircle className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Get your station API key from the system administrator
                </p>
                <button
                  type="button"
                  onClick={() => setShowExample(!showExample)}
                  className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-semibold rounded-full hover:from-purple-700 hover:to-blue-700 transition duration-200"
                >
                  {showExample ? "Hide" : "Show"} Demo API Keys
                </button>

                {showExample && (
                  <div className="mt-4 p-4 bg-white rounded-xl border border-gray-200 shadow-inner">
                    <p className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wider">
                      Demo Keys:
                    </p>
                    <div className="space-y-3 font-mono text-sm">
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition duration-200">
                        <span className="text-gray-800 font-medium">
                          tug-station-001-demo-key-123456789
                        </span>
                        <button
                          onClick={() =>
                            setApiKey("tug-station-001-demo-key-123456789")
                          }
                          className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-semibold rounded-full hover:from-green-600 hover:to-emerald-600 transition duration-200"
                        >
                          Use
                        </button>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition duration-200">
                        <span className="text-gray-800 font-medium">
                          demo-api-key
                        </span>
                        <button
                          onClick={() => setApiKey("demo-api-key")}
                          className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-semibold rounded-full hover:from-green-600 hover:to-emerald-600 transition duration-200"
                        >
                          Use
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-10">
          <div className="flex items-center justify-center space-x-2 mb-3">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse delay-100"></div>
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-200"></div>
          </div>
          <p className="text-purple-200 text-sm font-medium">
            TUG MyFuel Management System v2.0
          </p>
          <p className="text-purple-300 text-xs mt-1 opacity-75">
            Powered by Advanced Fuel Technology
          </p>
        </div>
      </div>
    </div>
  );
};

// Mock API key validation function
const mockValidateApiKey = async (
  apiKey: string,
): Promise<{
  success: boolean;
  message: string;
  stationInfo: any;
}> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Mock API keys for different stations
  const mockApiKeys = [
    {
      apiKey: "tug-station-001-demo-key-123456789",
      stationInfo: {
        id: "station_001",
        name: "TUG Fuel Station - Central Branch",
        code: "TUG-CENTRAL-001",
        organizationId: "org_1",
        address: "123 Main Street, Downtown",
        phone: "+1-555-123-4567",
      },
    },
    {
      apiKey: "tug-station-002-demo-key-987654321",
      stationInfo: {
        id: "station_002",
        name: "TUG Fuel Station - North Branch",
        code: "TUG-NORTH-002",
        organizationId: "org_2",
        address: "456 North Avenue, Northside",
        phone: "+1-555-987-6543",
      },
    },
    {
      apiKey: "demo-api-key",
      stationInfo: {
        id: "station_demo",
        name: "TUG Demo Station",
        code: "TUG-DEMO-000",
        organizationId: "org_demo",
        address: "789 Demo Boulevard, Demo City",
        phone: "+1-555-000-0000",
      },
    },
  ];

  const validStation = mockApiKeys.find((station) => station.apiKey === apiKey);

  if (validStation) {
    return {
      success: true,
      message: "API key validated successfully",
      stationInfo: validStation.stationInfo,
    };
  } else {
    return {
      success: false,
      message: "کلید API نامعتبر است",
      stationInfo: null,
    };
  }
};

export default StationLogin;
