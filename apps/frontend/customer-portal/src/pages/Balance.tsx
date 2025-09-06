import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Calendar,
  RefreshCw,
  DollarSign,
  Plus,
  Minus,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  PieChart,
  BarChart3,
  Eye,
  EyeOff,
} from "lucide-react";
import { apiService } from "../services/api";
import { formatCurrency, formatDate } from "../utils/helpers";
import { Card, Transaction } from "../types";

interface BalanceData {
  totalBalance: number;
  availableBalance: number;
  pendingTransactions: number;
  monthlySpent: number;
  lastTransaction: Transaction | null;
  transactions: Transaction[];
  cards: Card[];
}

const Balance: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [balanceData, setBalanceData] = useState<BalanceData>({
    totalBalance: 0,
    availableBalance: 0,
    pendingTransactions: 0,
    monthlySpent: 0,
    lastTransaction: null,
    transactions: [],
    cards: [],
  });
  const [showBalance, setShowBalance] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<
    "week" | "month" | "quarter"
  >("month");

  useEffect(() => {
    fetchBalanceData();
  }, []);

  const fetchBalanceData = async () => {
    setLoading(true);
    try {
      // Simulate API calls with mock data
      const [cardsResponse, transactionsResponse] = await Promise.all([
        apiService.getMyCards(),
        apiService.getMyTransactions(),
      ]);

      if (cardsResponse.success && transactionsResponse.success) {
        const cards = cardsResponse.data;
        const transactions = transactionsResponse.data;

        const totalBalance = cards.reduce((sum, card) => sum + card.balance, 0);
        const pendingTransactions = transactions.filter(
          (t) => t.status === "PENDING",
        ).length;
        const monthlySpent = transactions
          .filter((t) => {
            const transactionDate = new Date(t.createdAt);
            const now = new Date();
            return (
              transactionDate.getMonth() === now.getMonth() &&
              transactionDate.getFullYear() === now.getFullYear()
            );
          })
          .reduce((sum, t) => sum + t.amount, 0);

        setBalanceData({
          totalBalance,
          availableBalance: totalBalance * 0.95, // Mock calculation
          pendingTransactions,
          monthlySpent,
          lastTransaction: transactions[0] || null,
          transactions: transactions.slice(0, 5),
          cards,
        });
      }
    } catch (error) {
      console.error("Failed to fetch balance data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBalanceData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const mockSpendingData = [
    { month: "Jan", amount: 2400 },
    { month: "Feb", amount: 1398 },
    { month: "Mar", amount: 9800 },
    { month: "Apr", amount: 3908 },
    { month: "May", amount: 4800 },
    { month: "Jun", amount: 3800 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Balance & Analytics
          </h1>
          <p className="text-gray-600 mt-2">
            Monitor your fuel card balances and spending patterns
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-colors"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </motion.button>
        </div>
      </div>

      {/* Balance Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Total Balance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-8 text-white shadow-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Wallet className="h-8 w-8" />
            </div>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="text-white/80 hover:text-white"
            >
              {showBalance ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          <div>
            <p className="text-blue-100 text-sm font-medium">Total Balance</p>
            <h3 className="text-3xl font-bold mt-2">
              {showBalance
                ? formatCurrency(balanceData.totalBalance)
                : "••••••"}
            </h3>
            <div className="flex items-center mt-2 text-blue-100">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-sm">+5.2% from last month</span>
            </div>
          </div>
        </motion.div>

        {/* Available Balance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">
              Available Balance
            </p>
            <h3 className="text-3xl font-bold text-gray-900 mt-2">
              {showBalance
                ? formatCurrency(balanceData.availableBalance)
                : "••••••"}
            </h3>
            <p className="text-green-600 text-sm mt-2">Ready to use</p>
          </div>
        </motion.div>

        {/* Monthly Spent */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
              <TrendingDown className="h-8 w-8 text-white" />
            </div>
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">
              This Month Spent
            </p>
            <h3 className="text-3xl font-bold text-gray-900 mt-2">
              {showBalance
                ? formatCurrency(balanceData.monthlySpent)
                : "••••••"}
            </h3>
            <div className="flex items-center mt-2 text-purple-600">
              <Activity className="h-4 w-4 mr-1" />
              <span className="text-sm">12 transactions</span>
            </div>
          </div>
        </motion.div>

        {/* Pending Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Clock className="h-8 w-8 text-white" />
            </div>
          </div>
          <div>
            <p className="text-gray-600 text-sm font-medium">
              Pending Transactions
            </p>
            <h3 className="text-3xl font-bold text-gray-900 mt-2">
              {balanceData.pendingTransactions}
            </h3>
            <p className="text-orange-600 text-sm mt-2">Awaiting processing</p>
          </div>
        </motion.div>
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Spending Trends Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                Spending Trends
              </h3>
            </div>
          </div>

          {/* Mock Chart */}
          <div className="space-y-4">
            {mockSpendingData.map((item, index) => (
              <div
                key={item.month}
                className="flex items-center justify-between"
              >
                <span className="text-sm font-medium text-gray-600 w-12">
                  {item.month}
                </span>
                <div className="flex-1 mx-4">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(item.amount / 10000) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 w-16 text-right">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Card Balances */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                <CreditCard className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Card Balances</h3>
            </div>
          </div>

          <div className="space-y-4">
            {balanceData.cards.map((card, index) => (
              <div
                key={card.id}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl"
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      card.status === "ACTIVE"
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      •••• {card.cardNumber?.slice(-4)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {card.cardholderName}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    {showBalance ? formatCurrency(card.balance) : "••••••"}
                  </p>
                  <p
                    className={`text-sm ${
                      card.status === "ACTIVE"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {card.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
          </div>
          <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
            View All
          </button>
        </div>

        <div className="space-y-4">
          {balanceData.transactions.map((transaction, index) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    transaction.type === "FUEL_PURCHASE"
                      ? "bg-blue-100 text-blue-600"
                      : "bg-green-100 text-green-600"
                  }`}
                >
                  {transaction.type === "FUEL_PURCHASE" ? (
                    <Minus className="h-5 w-5" />
                  ) : (
                    <Plus className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {transaction.type === "FUEL_PURCHASE"
                      ? "Fuel Purchase"
                      : "Balance Top-up"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {formatDate(transaction.createdAt)} • ••••{" "}
                    {transaction.cardNumber?.slice(-4)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`font-bold ${
                    transaction.type === "FUEL_PURCHASE"
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  {transaction.type === "FUEL_PURCHASE" ? "-" : "+"}
                  {formatCurrency(transaction.amount)}
                </p>
                <p
                  className={`text-sm ${
                    transaction.status === "COMPLETED"
                      ? "text-green-600"
                      : transaction.status === "PENDING"
                        ? "text-orange-600"
                        : "text-red-600"
                  }`}
                >
                  {transaction.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Balance;
