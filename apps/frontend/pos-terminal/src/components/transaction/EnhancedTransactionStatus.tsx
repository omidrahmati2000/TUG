// Enhanced Transaction Status Component with Real-time Updates

import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  AlertTriangle,
  RotateCcw,
  Receipt,
  CreditCard,
  Fuel,
  DollarSign,
} from "lucide-react";
import TouchButton from "../ui/TouchButton";
import { Transaction } from "../../types";
import { DISPLAY_FORMATS, FUEL_TYPES } from "../../constants";
import toast from "react-hot-toast";

interface EnhancedTransactionStatusProps {
  transaction: Transaction;
  onNewTransaction: () => void;
  onShowReceipt?: () => void;
  showReceiptButton?: boolean;
}

const EnhancedTransactionStatus: React.FC<EnhancedTransactionStatusProps> = ({
  transaction,
  onNewTransaction,
  onShowReceipt,
  showReceiptButton = true,
}) => {
  const [animationPhase, setAnimationPhase] = useState<"processing" | "result">(
    "processing",
  );
  const [progress, setProgress] = useState(0);

  const fuelInfo = FUEL_TYPES.find((f) => f.id === transaction.fuelType);

  useEffect(() => {
    if (
      transaction.status === "processing" ||
      transaction.status === "pending"
    ) {
      // Simulate processing animation
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return 90; // Keep at 90% until real status comes
          return prev + Math.random() * 10;
        });
      }, 200);

      // Auto-switch to result after 3 seconds if still processing
      const timeout = setTimeout(() => {
        setAnimationPhase("result");
        setProgress(100);
      }, 3000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    } else {
      // Immediate result
      setAnimationPhase("result");
      setProgress(100);
    }
  }, [transaction.status]);

  const getStatusIcon = () => {
    switch (transaction.status) {
      case "processing":
      case "pending":
        return <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />;
      case "approved":
        return <CheckCircle className="w-16 h-16 text-green-600" />;
      case "rejected":
        return <XCircle className="w-16 h-16 text-red-600" />;
      case "timeout":
        return <Clock className="w-16 h-16 text-orange-600" />;
      case "cancelled":
        return <AlertTriangle className="w-16 h-16 text-gray-600" />;
      default:
        return <Clock className="w-16 h-16 text-gray-600" />;
    }
  };

  const getStatusText = () => {
    switch (transaction.status) {
      case "processing":
        return "در حال پردازش...";
      case "pending":
        return "در انتظار پردازش...";
      case "approved":
        return "تراکنش موفق";
      case "rejected":
        return "تراکنش رد شد";
      case "timeout":
        return "زمان پردازش تمام شد";
      case "cancelled":
        return "تراکنش لغو شد";
      default:
        return "نامشخص";
    }
  };

  const getStatusColor = () => {
    switch (transaction.status) {
      case "processing":
      case "pending":
        return "text-blue-600";
      case "approved":
        return "text-green-600";
      case "rejected":
        return "text-red-600";
      case "timeout":
        return "text-orange-600";
      case "cancelled":
        return "text-gray-600";
      default:
        return "text-gray-600";
    }
  };

  const getBackgroundColor = () => {
    switch (transaction.status) {
      case "processing":
      case "pending":
        return "bg-blue-50 border-blue-200";
      case "approved":
        return "bg-green-50 border-green-200";
      case "rejected":
        return "bg-red-50 border-red-200";
      case "timeout":
        return "bg-orange-50 border-orange-200";
      case "cancelled":
        return "bg-gray-50 border-gray-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const handleRetry = () => {
    toast.info("تلاش مجدد...");
    // In real implementation, this would retry the transaction
    onNewTransaction();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Status Header */}
      <div className={`p-8 text-center border-2 ${getBackgroundColor()}`}>
        <div className="flex flex-col items-center space-y-4">
          {/* Status Icon */}
          <div className="relative">
            {getStatusIcon()}

            {/* Processing Ring */}
            {(transaction.status === "processing" ||
              transaction.status === "pending") && (
              <div className="absolute inset-0 rounded-full border-4 border-blue-200">
                <div
                  className="absolute inset-0 rounded-full border-4 border-blue-600 border-r-transparent animate-spin"
                  style={{
                    animationDuration: "1s",
                  }}
                ></div>
              </div>
            )}
          </div>

          {/* Status Text */}
          <div>
            <h2 className={`text-3xl font-bold ${getStatusColor()}`}>
              {getStatusText()}
            </h2>

            {/* Progress Bar for Processing */}
            {(transaction.status === "processing" ||
              transaction.status === "pending") &&
              animationPhase === "processing" && (
                <div className="w-64 h-2 bg-gray-200 rounded-full mt-4 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              )}

            {/* Error Message */}
            {transaction.status === "rejected" && transaction.errorMessage && (
              <p className="text-red-600 text-lg mt-2 max-w-md mx-auto">
                {transaction.errorMessage}
              </p>
            )}

            {/* Processing Messages */}
            {(transaction.status === "processing" ||
              transaction.status === "pending") && (
              <div className="mt-4 space-y-2">
                <p className="text-blue-700">لطفاً منتظر بمانید...</p>
                <div className="flex items-center justify-center space-x-2 space-x-reverse text-sm text-blue-600">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Details */}
      <div className="p-6 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          جزئیات تراکنش
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Basic Info */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2 space-x-reverse">
                <CreditCard className="w-5 h-5 text-gray-600" />
                <span className="text-gray-600">شماره کارت:</span>
              </div>
              <span className="font-mono">
                ****{transaction.cardNumber.slice(-4)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Fuel className="w-5 h-5 text-gray-600" />
                <span className="text-gray-600">نوع سوخت:</span>
              </div>
              <div className="flex items-center space-x-2 space-x-reverse">
                {fuelInfo && (
                  <>
                    <span style={{ color: fuelInfo.color }}>
                      {fuelInfo.icon}
                    </span>
                    <span className="font-medium">{fuelInfo.name}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">مقدار:</span>
              <span className="font-bold">
                {transaction.quantity.toFixed(2)} لیتر
              </span>
            </div>
          </div>

          {/* Amount Info */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">قیمت واحد:</span>
              <span>{DISPLAY_FORMATS.CURRENCY.fa(transaction.unitPrice)}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2 space-x-reverse">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <span className="text-blue-700 font-medium">مبلغ کل:</span>
              </div>
              <span className="text-xl font-bold text-blue-600">
                {DISPLAY_FORMATS.CURRENCY.fa(transaction.totalAmount)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">زمان تراکنش:</span>
              <span className="font-medium">
                {DISPLAY_FORMATS.DATE.fa(transaction.timestamp)}
              </span>
            </div>
          </div>
        </div>

        {/* Additional Info for Successful Transactions */}
        {transaction.status === "approved" && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {transaction.receiptNumber && (
                <div className="flex justify-between">
                  <span className="text-green-700">شماره رسید:</span>
                  <span className="font-mono text-green-800">
                    {transaction.receiptNumber}
                  </span>
                </div>
              )}

              {transaction.balanceAfterCard && (
                <div className="flex justify-between">
                  <span className="text-green-700">موجودی باقیمانده:</span>
                  <span className="font-bold text-green-800">
                    {DISPLAY_FORMATS.CURRENCY.fa(transaction.balanceAfterCard)}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-green-700">کد پیگیری:</span>
                <span className="font-mono text-green-800">
                  {transaction.transactionRef}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-6 bg-gray-50 border-t">
        <div className="flex space-x-4 space-x-reverse justify-center">
          {/* New Transaction Button */}
          <TouchButton variant="primary" size="lg" onClick={onNewTransaction}>
            تراکنش جدید
          </TouchButton>

          {/* Receipt Button (for approved transactions) */}
          {transaction.status === "approved" && showReceiptButton && (
            <TouchButton variant="secondary" size="lg" onClick={onShowReceipt}>
              <Receipt className="w-5 h-5 ml-1" />
              مشاهده رسید
            </TouchButton>
          )}

          {/* Retry Button (for failed transactions) */}
          {(transaction.status === "rejected" ||
            transaction.status === "timeout") && (
            <TouchButton variant="warning" size="lg" onClick={handleRetry}>
              <RotateCcw className="w-5 h-5 ml-1" />
              تلاش مجدد
            </TouchButton>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedTransactionStatus;
