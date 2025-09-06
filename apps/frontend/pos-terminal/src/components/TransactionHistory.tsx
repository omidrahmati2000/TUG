import React from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  Fuel,
  DollarSign,
} from "lucide-react";

interface Transaction {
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
}

interface TransactionHistoryProps {
  transactions: Transaction[];
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "تأیید شده";
      case "rejected":
        return "رد شده";
      default:
        return "در انتظار";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "text-green-600";
      case "rejected":
        return "text-red-600";
      default:
        return "text-yellow-600";
    }
  };

  const getFuelTypeLabel = (fuelType: string) => {
    const labels = {
      GASOLINE_95: "بنزین سوپر",
      GASOLINE_91: "بنزین معمولی",
      DIESEL: "گازوئیل",
      CNG: "گاز طبیعی",
    };
    return labels[fuelType as keyof typeof labels] || fuelType;
  };

  const getFuelTypeIcon = (fuelType: string) => {
    switch (fuelType) {
      case "GASOLINE_95":
      case "GASOLINE_91":
        return "⛽";
      case "DIESEL":
        return "🚛";
      case "CNG":
        return "🚗";
      default:
        return "⛽";
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          تاریخچه تراکنش‌ها
        </h2>
        <div className="text-center py-12">
          <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">هیچ تراکنشی یافت نشد</p>
          <p className="text-gray-400 text-sm mt-2">
            تراکنش‌های انجام شده در اینجا نمایش داده خواهند شد
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">تاریخچه تراکنش‌ها</h2>
        <span className="text-sm text-gray-500">
          {transactions.length} تراکنش
        </span>
      </div>

      <div className="space-y-4">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start space-x-4 space-x-reverse">
              {/* Status Icon */}
              <div className="flex-shrink-0 pt-1">
                {getStatusIcon(transaction.status)}
              </div>

              {/* Transaction Details */}
              <div className="flex-1 min-w-0">
                {/* Header Row */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-mono">
                      {transaction.transactionRef}
                    </span>
                    <span
                      className={`text-sm font-medium ${getStatusColor(transaction.status)}`}
                    >
                      {getStatusText(transaction.status)}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {transaction.timestamp.toLocaleTimeString("fa-IR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {/* Card Number */}
                <div className="flex items-center space-x-2 space-x-reverse mb-2">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-mono text-gray-700">
                    {transaction.cardNumber.replace(/(\d{4})(?=\d)/g, "$1-")}
                  </span>
                </div>

                {/* Fuel & Amount Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    {/* Fuel Type */}
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <span className="text-lg">
                        {getFuelTypeIcon(transaction.fuelType)}
                      </span>
                      <span className="text-sm text-gray-600">
                        {getFuelTypeLabel(transaction.fuelType)}
                      </span>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center space-x-1 space-x-reverse text-sm text-gray-500">
                      <Fuel className="h-4 w-4" />
                      <span>{transaction.quantity} لیتر</span>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                    <span className="font-bold text-blue-600">
                      {transaction.amount.toLocaleString()} ریال
                    </span>
                  </div>
                </div>

                {/* Error Message */}
                {transaction.status === "rejected" &&
                  transaction.errorMessage && (
                    <div className="mt-2 text-sm text-red-600 bg-red-50 rounded px-2 py-1">
                      {transaction.errorMessage}
                    </div>
                  )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Footer */}
      <div className="border-t mt-6 pt-4">
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 space-x-reverse">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-gray-600">موفق:</span>
            </div>
            <span className="font-bold text-green-600">
              {transactions.filter((t) => t.status === "approved").length}
            </span>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 space-x-reverse">
              <XCircle className="h-4 w-4 text-red-600" />
              <span className="text-gray-600">رد شده:</span>
            </div>
            <span className="font-bold text-red-600">
              {transactions.filter((t) => t.status === "rejected").length}
            </span>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 space-x-reverse">
              <DollarSign className="h-4 w-4 text-blue-600" />
              <span className="text-gray-600">کل مبلغ:</span>
            </div>
            <span className="font-bold text-blue-600">
              {transactions
                .filter((t) => t.status === "approved")
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString()}{" "}
              ریال
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;
