import React, { useState } from "react";
import { Toaster } from "react-hot-toast";
import {
  CreditCard,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  Fuel,
  AlertTriangle,
  LogOut,
} from "lucide-react";
import StationLogin from "./components/StationLogin";
import TransactionForm from "./components/TransactionForm";
import TransactionStatus from "./components/TransactionStatus";
import TransactionHistory from "./components/TransactionHistory";
import "./styles/globals.css";

export interface Transaction {
  id: string;
  cardNumber: string;
  amount: number;
  fuelType: string;
  quantity: number;
  unitPrice: number;
  status: "pending" | "approved" | "rejected";
  timestamp: Date;
  stationCode: string;
  transactionRef: string;
  errorMessage?: string;
  balanceAfterOrg?: number;
  balanceAfterCard?: number;
  cardId?: string;
  organizationId?: string;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [stationInfo, setStationInfo] = useState<{
    id: string;
    name: string;
    code: string;
    organizationId: string;
    address: string;
    phone: string;
  } | null>(null);
  const [currentTransaction, setCurrentTransaction] =
    useState<Transaction | null>(null);
  const [transactionHistory, setTransactionHistory] = useState<Transaction[]>(
    [],
  );

  const handleLogin = (loginData: {
    apiKey: string;
    stationInfo: {
      id: string;
      name: string;
      code: string;
      organizationId: string;
      address: string;
      phone: string;
    };
  }) => {
    setApiKey(loginData.apiKey);
    setStationInfo(loginData.stationInfo);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setApiKey("");
    setStationInfo(null);
    setCurrentTransaction(null);
    setTransactionHistory([]);
  };

  const handleTransactionSubmit = async (
    transactionData: Omit<Transaction, "id" | "status" | "timestamp">,
  ) => {
    const transaction: Transaction = {
      id: `TXN_${Date.now()}`,
      ...transactionData,
      status: "pending",
      timestamp: new Date(),
    };

    setCurrentTransaction(transaction);

    try {
      // API call to API Gateway with proper flow
      const response = await fetch(
        "http://localhost:9000/api/transactions/process",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": apiKey,
            "X-Station-Code": stationInfo?.code || "",
            "X-Idempotency-Key": transaction.id,
          },
          body: JSON.stringify({
            cardNumber: transaction.cardNumber,
            amount: transaction.amount,
            transactionRef: transaction.transactionRef,
            apiKey: apiKey,
            fuelType: transaction.fuelType,
            fuelQuantity: transaction.quantity,
            fuelUnitPrice: transaction.unitPrice,
          }),
        },
      );

      if (response.ok) {
        const result = await response.json();
        transaction.status =
          result.status === "approved" ? "approved" : "rejected";
        if (result.status === "rejected") {
          transaction.errorMessage = result.rejectionReason || "تراکنش رد شد";
        }

        // Update transaction with backend response data
        if (result.balanceAfterOrg !== undefined) {
          transaction.balanceAfterOrg = result.balanceAfterOrg;
        }
        if (result.balanceAfterCard !== undefined) {
          transaction.balanceAfterCard = result.balanceAfterCard;
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        transaction.status = "rejected";
        transaction.errorMessage = errorData.message || "خطا در اتصال به سرور";
      }
    } catch (error) {
      transaction.status = "rejected";
      transaction.errorMessage = "خطا در اتصال به سرور";
    }

    setCurrentTransaction({ ...transaction });
    setTransactionHistory((prev) => [transaction, ...prev.slice(0, 9)]); // Keep last 10 transactions
  };

  const handleNewTransaction = () => {
    setCurrentTransaction(null);
  };

  if (!isAuthenticated) {
    return <StationLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute top-0 left-0 w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, #6366f1 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, #8b5cf6 0%, transparent 50%)`,
          }}
        ></div>
      </div>

      <Toaster position="top-center" />

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-xl shadow-xl border-b border-white/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl shadow-lg">
                <Fuel className="h-8 w-8 text-white" />
              </div>
              <div className="text-right">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  TUG Fuel POS System
                </h1>
                <p className="text-lg text-gray-600 font-medium">
                  {stationInfo?.name}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 font-medium">
                    System Online
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-6 space-x-reverse">
              <div className="text-left bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-2xl border border-gray-200 shadow-sm">
                <div className="text-sm text-gray-600 font-medium">
                  Station Code:{" "}
                  <span className="font-bold text-gray-900">
                    {stationInfo?.code}
                  </span>
                </div>
                <div className="text-sm text-gray-600 font-medium mt-1">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  - {new Date().toLocaleTimeString("en-US", { hour12: false })}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 space-x-reverse px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-105"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Transaction Form or Status */}
          <div className="lg:col-span-2">
            {!currentTransaction ? (
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20">
                <div className="flex items-center space-x-4 space-x-reverse mb-8">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <CreditCard className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                      New Transaction
                    </h2>
                    <p className="text-gray-600 font-medium mt-1">
                      Process fuel card transaction
                    </p>
                  </div>
                </div>
                <TransactionForm
                  onSubmit={handleTransactionSubmit}
                  stationCode={stationInfo?.code || ""}
                />
              </div>
            ) : (
              <TransactionStatus
                transaction={currentTransaction}
                onNewTransaction={handleNewTransaction}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Station Info */}
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Fuel className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Station Information
                </h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                  <span className="text-gray-600 font-medium">
                    Station Name:
                  </span>
                  <span className="font-bold text-gray-900">
                    {stationInfo?.name}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                  <span className="text-gray-600 font-medium">
                    Station Code:
                  </span>
                  <span className="font-bold text-gray-900 font-mono">
                    {stationInfo?.code}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                  <span className="text-gray-600 font-medium">Phone:</span>
                  <span className="font-bold text-gray-900">
                    {stationInfo?.phone}
                  </span>
                </div>
                <div className="p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                  <span className="text-gray-600 font-medium block mb-2">
                    Address:
                  </span>
                  <p className="text-sm font-medium text-gray-900">
                    {stationInfo?.address}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Today's Statistics
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-4 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-6 w-6" />
                      <span className="font-semibold">Successful</span>
                    </div>
                    <span className="text-2xl font-bold">
                      {
                        transactionHistory.filter(
                          (t) => t.status === "approved",
                        ).length
                      }
                    </span>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl p-4 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <XCircle className="h-6 w-6" />
                      <span className="font-semibold">Rejected</span>
                    </div>
                    <span className="text-2xl font-bold">
                      {
                        transactionHistory.filter(
                          (t) => t.status === "rejected",
                        ).length
                      }
                    </span>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-yellow-500 to-amber-500 rounded-2xl p-4 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Clock className="h-6 w-6" />
                      <span className="font-semibold">Pending</span>
                    </div>
                    <span className="text-2xl font-bold">
                      {
                        transactionHistory.filter((t) => t.status === "pending")
                          .length
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-3xl shadow-2xl p-8 text-white">
              <div className="flex items-center justify-center space-x-3">
                <div className="w-4 h-4 bg-white rounded-full animate-pulse shadow-lg"></div>
                <span className="text-lg font-bold">System Online & Ready</span>
              </div>
              <div className="mt-4 text-center">
                <div className="text-sm opacity-90">
                  All services operational
                </div>
                <div className="flex justify-center space-x-2 mt-3">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        {transactionHistory.length > 0 && (
          <div className="mt-8">
            <TransactionHistory transactions={transactionHistory} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
