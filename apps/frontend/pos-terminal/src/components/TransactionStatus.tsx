import React from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  CreditCard,
  DollarSign,
  Fuel,
  RefreshCw,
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

interface TransactionStatusProps {
  transaction: Transaction;
  onNewTransaction: () => void;
}

const TransactionStatus: React.FC<TransactionStatusProps> = ({
  transaction,
  onNewTransaction,
}) => {
  const getStatusIcon = () => {
    switch (transaction.status) {
      case "approved":
        return <CheckCircle className="h-16 w-16 text-green-500" />;
      case "rejected":
        return <XCircle className="h-16 w-16 text-red-500" />;
      default:
        return <Clock className="h-16 w-16 text-yellow-500 animate-pulse" />;
    }
  };

  const getStatusText = () => {
    switch (transaction.status) {
      case "approved":
        return "تراکنش تأیید شد";
      case "rejected":
        return "تراکنش رد شد";
      default:
        return "در حال بررسی...";
    }
  };

  const getStatusColor = () => {
    switch (transaction.status) {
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
      GASOLINE_95: "بنزین سوپر (95 اکتان)",
      GASOLINE_91: "بنزین معمولی (91 اکتان)",
      DIESEL: "گازوئیل",
      CNG: "گاز طبیعی (CNG)",
    };
    return labels[fuelType as keyof typeof labels] || fuelType;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      {/* Status Header */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">{getStatusIcon()}</div>
        <h2 className={`text-2xl font-bold mb-2 ${getStatusColor()}`}>
          {getStatusText()}
        </h2>
        <p className="text-gray-600">کد تراکنش: {transaction.transactionRef}</p>
      </div>

      {/* Transaction Details */}
      <div className="space-y-6 mb-8">
        {/* Card Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center space-x-3 space-x-reverse mb-3">
            <CreditCard className="h-5 w-5 text-gray-600" />
            <span className="font-medium text-gray-700">اطلاعات کارت</span>
          </div>
          <p className="text-lg font-mono tracking-wider">
            {transaction.cardNumber.replace(/(\d{4})(?=\d)/g, "$1-")}
          </p>
        </div>

        {/* Fuel Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center space-x-3 space-x-reverse mb-3">
            <Fuel className="h-5 w-5 text-gray-600" />
            <span className="font-medium text-gray-700">اطلاعات سوخت</span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">نوع سوخت:</span>
              <p className="font-medium">
                {getFuelTypeLabel(transaction.fuelType)}
              </p>
            </div>
            <div>
              <span className="text-gray-600">مقدار:</span>
              <p className="font-medium">{transaction.quantity} لیتر</p>
            </div>
          </div>
        </div>

        {/* Amount Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center space-x-3 space-x-reverse mb-3">
            <DollarSign className="h-5 w-5 text-gray-600" />
            <span className="font-medium text-gray-700">اطلاعات مبلغ</span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">قیمت واحد:</span>
              <p className="font-medium">
                {transaction.unitPrice.toLocaleString()} ریال
              </p>
            </div>
            <div>
              <span className="text-gray-600">مبلغ کل:</span>
              <p className="font-bold text-lg text-blue-600">
                {transaction.amount.toLocaleString()} ریال
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {transaction.status === "rejected" && transaction.errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start space-x-3 space-x-reverse">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-red-800">دلیل رد تراکنش:</p>
                <p className="text-red-700 mt-1">{transaction.errorMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {transaction.status === "approved" && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-3 space-x-reverse">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium text-green-800">
                  تراکنش با موفقیت انجام شد
                </p>
                <p className="text-green-700 text-sm">سوخت آماده تحویل است</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Info */}
      <div className="border-t pt-6 mb-6">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>زمان تراکنش:</span>
          <span>{transaction.timestamp.toLocaleString("fa-IR")}</span>
        </div>
        <div className="flex justify-between items-center text-sm text-gray-600 mt-2">
          <span>کد جایگاه:</span>
          <span>{transaction.stationCode}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={onNewTransaction}
          className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-medium text-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          <div className="flex items-center justify-center space-x-2 space-x-reverse">
            <RefreshCw className="h-5 w-5" />
            <span>تراکنش جدید</span>
          </div>
        </button>

        {transaction.status === "approved" && (
          <button
            onClick={() => window.print()}
            className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            چاپ رسید
          </button>
        )}
      </div>

      {/* Footer Message */}
      <div className="text-center text-sm text-gray-500 mt-6">
        <p>در صورت بروز مشکل با مسئول جایگاه تماس بگیرید</p>
      </div>
    </div>
  );
};

export default TransactionStatus;
