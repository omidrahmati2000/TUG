import React from "react";
import { motion } from "framer-motion";
import {
  Building2,
  CreditCard,
  Receipt,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Fuel,
  MapPin,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatNumber } from "@/lib/utils";

// Mock data
const dashboardStats = {
  organizations: {
    total: 1250,
    active: 1180,
    inactive: 45,
    suspended: 25,
    newThisMonth: 85,
    growth: 12.5,
  },
  cards: {
    total: 15420,
    active: 14250,
    blocked: 890,
    expired: 280,
    newThisMonth: 456,
    growth: 8.3,
  },
  transactions: {
    total: 89456,
    pending: 234,
    settled: 88890,
    failed: 332,
    todayCount: 1250,
    todayAmount: 125000,
    monthlyAmount: 2840000,
    growth: 15.7,
  },
  balance: {
    totalBalance: 15420000,
    averageBalance: 12340,
    lowBalanceAlerts: 23,
    growth: -2.1,
  },
  revenue: {
    daily: 45000,
    weekly: 285000,
    monthly: 1250000,
    yearly: 14500000,
    growth: 18.2,
  },
};

const transactionData = [
  { name: "Jan", amount: 1200000, transactions: 5400 },
  { name: "Feb", amount: 1350000, transactions: 6100 },
  { name: "Mar", amount: 1180000, transactions: 5200 },
  { name: "Apr", amount: 1420000, transactions: 6800 },
  { name: "May", amount: 1380000, transactions: 6400 },
  { name: "Jun", amount: 1250000, transactions: 5800 },
];

const organizationGrowthData = [
  { name: "Jan", organizations: 1100, users: 12400 },
  { name: "Feb", organizations: 1140, users: 13200 },
  { name: "Mar", organizations: 1165, users: 13800 },
  { name: "Apr", organizations: 1190, users: 14100 },
  { name: "May", organizations: 1220, users: 14800 },
  { name: "Jun", organizations: 1250, users: 15200 },
];

const cardStatusData = [
  { name: "Active", value: 14250, color: "#10B981" },
  { name: "Blocked", value: 890, color: "#EF4444" },
  { name: "Expired", value: 280, color: "#F59E0B" },
];

const topOrganizations = [
  {
    name: "Petro Express Ltd",
    transactions: 2450,
    amount: 245000,
    growth: 15.2,
  },
  {
    name: "FuelCorp Industries",
    transactions: 1890,
    amount: 189000,
    growth: 12.8,
  },
  {
    name: "Global Logistics Co",
    transactions: 1650,
    value: 165000,
    growth: -2.3,
  },
  {
    name: "Metro Transport LLC",
    transactions: 1420,
    amount: 142000,
    growth: 8.7,
  },
  {
    name: "Fleet Solutions Inc",
    transactions: 1280,
    amount: 128000,
    growth: 22.1,
  },
];

const recentActivities = [
  {
    type: "transaction",
    message: "Large transaction processed for Petro Express Ltd",
    amount: 15000,
    time: "2 minutes ago",
    status: "success",
  },
  {
    type: "organization",
    message: "New organization Metro Gas registered",
    time: "15 minutes ago",
    status: "info",
  },
  {
    type: "card",
    message: "Card blocked for suspicious activity",
    time: "1 hour ago",
    status: "warning",
  },
  {
    type: "alert",
    message: "Low balance alert for 3 organizations",
    time: "2 hours ago",
    status: "error",
  },
];

export const Dashboard: React.FC = () => {
  const statCards = [
    {
      title: "Total Organizations",
      value: formatNumber(dashboardStats.organizations.total),
      change: dashboardStats.organizations.growth,
      icon: Building2,
      color: "from-blue-500 to-blue-600",
      description: `${dashboardStats.organizations.newThisMonth} new this month`,
    },
    {
      title: "Active Cards",
      value: formatNumber(dashboardStats.cards.active),
      change: dashboardStats.cards.growth,
      icon: CreditCard,
      color: "from-green-500 to-green-600",
      description: `${dashboardStats.cards.newThisMonth} issued this month`,
    },
    {
      title: "Total Transactions",
      value: formatNumber(dashboardStats.transactions.total),
      change: dashboardStats.transactions.growth,
      icon: Receipt,
      color: "from-purple-500 to-purple-600",
      description: `${dashboardStats.transactions.todayCount} today`,
    },
    {
      title: "Monthly Revenue",
      value: formatCurrency(dashboardStats.revenue.monthly),
      change: dashboardStats.revenue.growth,
      icon: DollarSign,
      color: "from-yellow-500 to-yellow-600",
      description: formatCurrency(dashboardStats.revenue.daily) + " today",
    },
  ];

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Welcome back! Here's what's happening with your fuel management
            system.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" className="flex items-center space-x-2">
            <ArrowUpRight className="w-4 h-4" />
            <span>Export Report</span>
          </Button>
          <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
            <TrendingUp className="w-4 h-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="relative overflow-hidden hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                      {stat.value}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {stat.description}
                    </p>
                  </div>
                  <div
                    className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}
                  >
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="flex items-center mt-4">
                  {stat.change >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      stat.change >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {Math.abs(stat.change)}%
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                    from last month
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transaction Trends */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <span>Transaction Trends</span>
            </CardTitle>
            <CardDescription>
              Monthly transaction volume and amount over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={transactionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip
                    formatter={(value, name) => [
                      name === "amount"
                        ? formatCurrency(Number(value))
                        : formatNumber(Number(value)),
                      name === "amount"
                        ? "Transaction Amount"
                        : "Transaction Count",
                    ]}
                  />
                  <Legend />
                  <Bar
                    yAxisId="right"
                    dataKey="transactions"
                    fill="#8884d8"
                    name="transactions"
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="amount"
                    stroke="#82ca9d"
                    strokeWidth={3}
                    name="amount"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Organization Growth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-purple-500" />
              <span>Organization Growth</span>
            </CardTitle>
            <CardDescription>
              Organizations and user growth over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={organizationGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="organizations"
                    stackId="1"
                    stroke="#8884d8"
                    fill="#8884d8"
                  />
                  <Area
                    type="monotone"
                    dataKey="users"
                    stackId="2"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-green-500" />
              <span>Card Status Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cardStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) =>
                      `${name}: ${formatNumber(value)}`
                    }
                  >
                    {cardStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Organizations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-blue-500" />
              <span>Top Organizations</span>
            </CardTitle>
            <CardDescription>
              Highest transaction volume this month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topOrganizations.map((org, index) => (
                <div
                  key={org.name}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {org.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatNumber(org.transactions)} transactions
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(org.amount)}
                    </p>
                    <div className="flex items-center space-x-1">
                      {org.growth >= 0 ? (
                        <TrendingUp className="w-3 h-3 text-green-500" />
                      ) : (
                        <TrendingDown className="w-3 h-3 text-red-500" />
                      )}
                      <span
                        className={`text-sm ${
                          org.growth >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {Math.abs(org.growth)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              <span>Recent Activities</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 ${
                      activity.status === "success"
                        ? "bg-green-500"
                        : activity.status === "warning"
                          ? "bg-yellow-500"
                          : activity.status === "error"
                            ? "bg-red-500"
                            : "bg-blue-500"
                    }`}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.message}
                    </p>
                    {activity.amount && (
                      <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                        {formatCurrency(activity.amount)}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};
