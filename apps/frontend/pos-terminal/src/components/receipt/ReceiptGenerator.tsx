// Receipt Generator Component with Print Support

import React, { useRef } from "react";
import {
  Printer,
  Download,
  Mail,
  Share2,
  QrCode,
  CheckCircle,
} from "lucide-react";
import TouchButton from "../ui/TouchButton";
import { Receipt, Transaction, StationInfo } from "../../types";
import { DISPLAY_FORMATS, RECEIPT_TEMPLATES } from "../../constants";
import toast from "react-hot-toast";

interface ReceiptGeneratorProps {
  transaction: Transaction;
  stationInfo: StationInfo;
  onClose?: () => void;
  showPrintOptions?: boolean;
}

const ReceiptGenerator: React.FC<ReceiptGeneratorProps> = ({
  transaction,
  stationInfo,
  onClose,
  showPrintOptions = true,
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  const receiptData: Receipt = {
    transactionId: transaction.id,
    receiptNumber: transaction.receiptNumber || `R${Date.now()}`,
    stationInfo,
    transaction,
    cardInfo: {
      maskedNumber: `****-****-****-${transaction.cardNumber.slice(-4)}`,
      balance: transaction.balanceAfterCard,
    },
    timestamp: new Date(),
    qrCode: `TUG-${transaction.id}-${transaction.transactionRef}`,
  };

  const handlePrint = async () => {
    try {
      // Check if native printing is available
      if ("print" in window) {
        // Create a new window for printing
        const printWindow = window.open("", "_blank", "width=400,height=600");
        if (printWindow) {
          printWindow.document.write(generatePrintHTML());
          printWindow.document.close();
          printWindow.focus();

          setTimeout(() => {
            printWindow.print();
            printWindow.close();
          }, 250);

          toast.success("رسید ارسال شد به پرینتر");
        } else {
          throw new Error("Could not open print window");
        }
      } else {
        throw new Error("Printing not supported");
      }
    } catch (error) {
      console.error("Print error:", error);
      toast.error("خطا در چاپ رسید");
    }
  };

  const handleDownload = () => {
    try {
      const element = document.createElement("a");
      const file = new Blob([generateTextReceipt()], {
        type: "text/plain;charset=utf-8",
      });
      element.href = URL.createObjectURL(file);
      element.download = `receipt_${receiptData.receiptNumber}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success("رسید دانلود شد");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("خطا در دانلود رسید");
    }
  };

  const handleEmail = () => {
    const subject = `رسید تراکنش - ${receiptData.receiptNumber}`;
    const body = generateTextReceipt();
    const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailto);
    toast.info("برنامه ایمیل باز می‌شود");
  };

  const handleShare = async () => {
    const shareData = {
      title: `رسید تراکنش - ${receiptData.receiptNumber}`,
      text: generateTextReceipt(),
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        toast.success("رسید به اشتراک گذاشته شد");
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(generateTextReceipt());
        toast.success("رسید در کلیپ‌بورد کپی شد");
      }
    } catch (error) {
      console.error("Share error:", error);
      toast.error("خطا در به اشتراک گذاری");
    }
  };

  const generateTextReceipt = (): string => {
    return `
${RECEIPT_TEMPLATES.HEADER.FA}

       ${stationInfo.name}
    ${stationInfo.address}
    تلفن: ${stationInfo.phone}

────────────────────────────────────────

شماره رسید: ${receiptData.receiptNumber}
تاریخ و زمان: ${DISPLAY_FORMATS.DATE.fa(receiptData.timestamp)}

کارت: ${receiptData.cardInfo?.maskedNumber}
کد تراکنش: ${transaction.transactionRef}

────────────────────────────────────────

نوع سوخت: ${
      transaction.fuelType === "gasoline"
        ? "بنزین"
        : transaction.fuelType === "diesel"
          ? "گازوئیل"
          : "CNG"
    }
مقدار: ${transaction.quantity.toFixed(2)} لیتر
قیمت واحد: ${DISPLAY_FORMATS.CURRENCY.fa(transaction.unitPrice)}
مبلغ کل: ${DISPLAY_FORMATS.CURRENCY.fa(transaction.totalAmount)}

وضعیت: ${
      transaction.status === "approved"
        ? "✓ تایید شده"
        : transaction.status === "rejected"
          ? "✗ رد شده"
          : "⏳ در انتظار"
    }

${
  transaction.balanceAfterCard
    ? `موجودی باقیمانده: ${DISPLAY_FORMATS.CURRENCY.fa(transaction.balanceAfterCard)}`
    : ""
}

────────────────────────────────────────

QR Code: ${receiptData.qrCode}

${RECEIPT_TEMPLATES.FOOTER.FA}
    `;
  };

  const generatePrintHTML = (): string => {
    return `
    <!DOCTYPE html>
    <html dir="rtl" lang="fa">
    <head>
      <meta charset="UTF-8">
      <title>رسید - ${receiptData.receiptNumber}</title>
      <style>
        @media print {
          @page { 
            size: 80mm auto; 
            margin: 0; 
          }
          body { 
            margin: 0; 
            font-family: 'Courier New', monospace; 
            font-size: 12px;
            line-height: 1.3;
            width: 80mm;
            background: white;
          }
        }
        body {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          line-height: 1.3;
          max-width: 80mm;
          margin: 0 auto;
          padding: 10px;
          background: white;
          color: black;
        }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .separator { 
          border-top: 1px dashed #000; 
          margin: 5px 0; 
        }
        pre { 
          font-family: inherit; 
          margin: 0; 
          white-space: pre-wrap; 
        }
      </style>
    </head>
    <body>
      <pre>${generateTextReceipt()}</pre>
    </body>
    </html>
    `;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">رسید تراکنش</h2>
              <p className="text-sm text-gray-600">
                شماره رسید: {receiptData.receiptNumber}
              </p>
            </div>
          </div>
          {transaction.status === "approved" && (
            <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              ✓ موفق
            </div>
          )}
          {transaction.status === "rejected" && (
            <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
              ✗ ناموفق
            </div>
          )}
        </div>
      </div>

      {/* Receipt Content */}
      <div ref={receiptRef} className="p-6">
        {/* Station Info */}
        <div className="text-center mb-6 pb-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">
            {stationInfo.name}
          </h3>
          <p className="text-sm text-gray-600 mt-1">{stationInfo.address}</p>
          <p className="text-sm text-gray-600">تلفن: {stationInfo.phone}</p>
        </div>

        {/* Transaction Info */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">تاریخ و زمان:</span>
            <span className="font-medium">
              {DISPLAY_FORMATS.DATE.fa(receiptData.timestamp)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-600">شماره کارت:</span>
            <span className="font-mono">
              {receiptData.cardInfo?.maskedNumber}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-600">کد تراکنش:</span>
            <span className="font-mono text-sm">
              {transaction.transactionRef}
            </span>
          </div>
        </div>

        {/* Fuel Details */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">نوع سوخت:</span>
              <span className="font-medium">
                {transaction.fuelType === "gasoline"
                  ? "⛽ بنزین"
                  : transaction.fuelType === "diesel"
                    ? "🚛 گازوئیل"
                    : "🔥 CNG"}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">مقدار:</span>
              <span className="font-bold">
                {transaction.quantity.toFixed(2)} لیتر
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">قیمت واحد:</span>
              <span>{DISPLAY_FORMATS.CURRENCY.fa(transaction.unitPrice)}</span>
            </div>

            <div className="border-t border-gray-200 pt-2 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-800">
                  مبلغ کل:
                </span>
                <span className="text-xl font-bold text-blue-600">
                  {DISPLAY_FORMATS.CURRENCY.fa(transaction.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Balance Info */}
        {transaction.balanceAfterCard && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-blue-700">موجودی باقیمانده:</span>
              <span className="font-bold text-blue-800">
                {DISPLAY_FORMATS.CURRENCY.fa(transaction.balanceAfterCard)}
              </span>
            </div>
          </div>
        )}

        {/* QR Code (Mock) */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 border-2 border-gray-300 rounded-lg">
            <QrCode className="w-12 h-12 text-gray-400" />
          </div>
          <p className="text-xs text-gray-500 mt-2">QR Code برای پیگیری</p>
          <p className="text-xs text-gray-500 font-mono">
            {receiptData.qrCode}
          </p>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500 border-t border-gray-200 pt-4">
          <p>با تشکر از انتخاب شما</p>
          <p className="mt-1">Thank you for choosing us</p>
        </div>
      </div>

      {/* Print Options */}
      {showPrintOptions && (
        <div className="bg-gray-50 px-6 py-4 border-t">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <TouchButton
              variant="primary"
              size="md"
              fullWidth
              onClick={handlePrint}
            >
              <Printer className="w-4 h-4 ml-1" />
              چاپ
            </TouchButton>

            <TouchButton
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleDownload}
            >
              <Download className="w-4 h-4 ml-1" />
              دانلود
            </TouchButton>

            <TouchButton
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleEmail}
            >
              <Mail className="w-4 h-4 ml-1" />
              ایمیل
            </TouchButton>

            <TouchButton
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleShare}
            >
              <Share2 className="w-4 h-4 ml-1" />
              اشتراک
            </TouchButton>
          </div>

          {onClose && (
            <TouchButton
              variant="secondary"
              size="lg"
              fullWidth
              onClick={onClose}
              className="mt-3"
            >
              بستن
            </TouchButton>
          )}
        </div>
      )}
    </div>
  );
};

export default ReceiptGenerator;
