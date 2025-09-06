import React from "react";
import {
  CreditCard,
  DollarSign,
  TrendingUp,
  Activity,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { organizationService } from "../services/organizationService";
import { mockDashboardStats } from "../data/mockData";

const Dashboard: React.FC = () => {
  // Use mock data instead of API call
  const stats = mockDashboardStats;
  const isLoading = false;

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-lg shadow-sm border h-24"
              ></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
          Welcome Back
        </h1>
        <p className="text-xl text-gray-600 font-medium">
          Organization fleet and fuel card management
        </p>
        <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full mx-auto mt-4"></div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatsCard
          title="Total Balance"
          value={`$${stats.balance.toLocaleString()}`}
          icon={<DollarSign className="h-8 w-8 text-white" />}
          trend="+12.5%"
          trendColor="text-green-600"
          bgGradient="from-green-500 to-emerald-500"
        />
        <StatsCard
          title="Active Cards"
          value={stats.activeCards.toString()}
          icon={<CreditCard className="h-8 w-8 text-white" />}
          trend="+1"
          trendColor="text-blue-600"
          bgGradient="from-blue-500 to-indigo-500"
        />
        <StatsCard
          title="Today's Transactions"
          value={stats.todayTransactions.toString()}
          icon={<Activity className="h-8 w-8 text-white" />}
          trend="+8.2%"
          trendColor="text-green-600"
          bgGradient="from-purple-500 to-pink-500"
        />
        <StatsCard
          title="Monthly Savings"
          value={`$${stats.monthlySaving.toLocaleString()}`}
          icon={<TrendingUp className="h-8 w-8 text-white" />}
          trend="+15.3%"
          trendColor="text-green-600"
          bgGradient="from-orange-500 to-red-500"
        />
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quick Actions */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20">
          <div className="p-8">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Quick Actions
              </h2>
            </div>
            <div className="space-y-3">
              <QuickActionButton
                title="Top Up Balance"
                description="Add funds to organization account"
                icon={<DollarSign className="h-5 w-5" />}
                onClick={() => console.log("Top up balance")}
              />
              <QuickActionButton
                title="Issue New Card"
                description="Request a new fuel card"
                icon={<CreditCard className="h-5 w-5" />}
                onClick={() => console.log("Issue new card")}
              />
              <QuickActionButton
                title="View Reports"
                description="View consumption reports"
                icon={<Activity className="h-5 w-5" />}
                onClick={() => console.log("View reports")}
              />
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20">
          <div className="p-8">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Recent Transactions
              </h2>
            </div>
            <div className="space-y-3">
              {stats.recentTransactions.map((transaction, index) => (
                <TransactionItem key={index} transaction={transaction} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {stats?.alerts && stats.alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">
              Alerts & Notifications
            </h2>
            <div className="space-y-3">
              {stats.alerts.map((alert: any, index: number) => (
                <div
                  key={index}
                  className={`flex items-start space-x-3 p-3 rounded-lg ${
                    alert.type === "warning"
                      ? "bg-yellow-50 border border-yellow-200"
                      : alert.type === "error"
                        ? "bg-red-50 border border-red-200"
                        : "bg-green-50 border border-green-200"
                  }`}
                >
                  {alert.type === "warning" ? (
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  ) : alert.type === "error" ? (
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{alert.title}</p>
                    <p className="text-sm text-gray-600">{alert.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatsCard: React.FC<{
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendColor: string;
  bgGradient: string;
}> = ({ title, value, icon, trend, trendColor, bgGradient }) => {
  return (
    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
      <div className={`bg-gradient-to-r ${bgGradient} p-6`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/90 text-sm font-medium">{title}</p>
            <p className="text-white text-3xl font-bold mt-2">{value}</p>
          </div>
          <div className="bg-white/20 backdrop-blur rounded-2xl p-3">
            {icon}
          </div>
        </div>
      </div>
      <div className="p-6">
        <p className={`text-sm font-medium ${trendColor} flex items-center`}>
          <TrendingUp className="h-4 w-4 mr-1" />
          {trend} from last month
        </p>
      </div>
    </div>
  );
};

const QuickActionButton: React.FC<{
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
}> = ({ title, description, icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors text-left"
    >
      <div className="flex-shrink-0 text-blue-600">{icon}</div>
      <div className="flex-1">
        <p className="font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </button>
  );
};

const TransactionItem: React.FC<{ transaction: any }> = ({ transaction }) => {
  return (
    <div className="flex items-center space-x-3 p-3 rounded-lg border">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <CreditCard className="h-4 w-4 text-blue-600" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {transaction.cardNumber || "Fuel Card"}
        </p>
        <p className="text-sm text-gray-500">
          {transaction.stationName || "Gas Station"}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-medium text-gray-900">
          ${transaction.amount?.toLocaleString()}
        </p>
        <p className="text-xs text-gray-500">{transaction.date || "Today"}</p>
      </div>
    </div>
  );
};

export default Dashboard;
