// Reports Dashboard Component

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  Calendar,
  Clock,
  TrendingUp,
  Download,
  Filter,
  RefreshCw,
  User,
  Fuel,
  CreditCard,
  DollarSign,
} from "lucide-react";
import TouchButton from "../ui/TouchButton";
import { DailyReport, ShiftReport, Transaction } from "../../types";
import { DISPLAY_FORMATS, FUEL_TYPES } from "../../constants";
import apiService from "../../services/api";
import storageService from "../../services/storage";
import toast from "react-hot-toast";

interface ReportsDashboardProps {
  stationCode: string;
  operatorId?: string;
}

type ReportType = "daily" | "shift" | "current";
type TimeRange = "today" | "yesterday" | "week" | "month";

const ReportsDashboard: React.FC<ReportsDashboardProps> = ({
  stationCode,
  operatorId,
}) => {
  const [reportType, setReportType] = useState<ReportType>("daily");
  const [timeRange, setTimeRange] = useState<TimeRange>("today");
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null);
  const [shiftReport, setShiftReport] = useState<ShiftReport | null>(null);
  const [currentShiftId, setCurrentShiftId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    loadReports();

    // Auto-refresh every 5 minutes
    const interval = setInterval(loadReports, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [reportType, timeRange]);

  const loadReports = async () => {
    setIsLoading(true);
    try {
      if (reportType === "daily") {
        await loadDailyReport();
      } else if (reportType === "shift") {
        await loadShiftReport();
      }
      setLastUpdated(new Date());
    } catch (error) {
      toast.error("خطا در بارگذاری گزارشات");
    } finally {
      setIsLoading(false);
    }
  };

  const loadDailyReport = async () => {
    const date = getDateForRange(timeRange);
    try {
      const report = await apiService.getDailyReport(date, stationCode);
      setDailyReport(report);
    } catch (error) {
      // Use cached transactions for offline report
      const cachedTransactions = storageService.getTransactionHistory();
      const report = generateDailyReportFromCache(cachedTransactions, date);
      setDailyReport(report);
    }
  };

  const loadShiftReport = async () => {
    if (currentShiftId) {
      try {
        const report = await apiService.getShiftReport(currentShiftId);
        setShiftReport(report);
      } catch (error) {
        toast.error("خطا در بارگذاری گزارش شیفت");
      }
    }
  };

  const startNewShift = async () => {
    if (!operatorId) {
      toast.error("برای شروع شیفت باید به عنوان اپراتور وارد شوید");
      return;
    }

    try {
      const result = await apiService.startShift(operatorId);
      if (result.success && result.shiftId) {
        setCurrentShiftId(result.shiftId);
        toast.success("شیفت جدید شروع شد");
        loadReports();
      }
    } catch (error) {
      toast.error("خطا در شروع شیفت");
    }
  };

  const endCurrentShift = async () => {
    if (!currentShiftId) return;

    try {
      const result = await apiService.endShift(currentShiftId);
      if (result.success) {
        setCurrentShiftId(null);
        if (result.report) {
          setShiftReport(result.report);
        }
        toast.success("شیفت پایان یافت");
      }
    } catch (error) {
      toast.error("خطا در پایان شیفت");
    }
  };

  const downloadReport = () => {
    const report = reportType === "daily" ? dailyReport : shiftReport;
    if (!report) return;

    const reportData = generateReportText(report);
    const blob = new Blob([reportData], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${reportType}_report_${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("گزارش دانلود شد");
  };

  const getDateForRange = (range: TimeRange): string => {
    const today = new Date();
    switch (range) {
      case "today":
        return today.toISOString().split("T")[0];
      case "yesterday":
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return yesterday.toISOString().split("T")[0];
      case "week":
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return weekAgo.toISOString().split("T")[0];
      case "month":
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return monthAgo.toISOString().split("T")[0];
      default:
        return today.toISOString().split("T")[0];
    }
  };

  const generateDailyReportFromCache = (
    transactions: Transaction[],
    date: string,
  ): DailyReport => {
    const dateObj = new Date(date);
    const dayTransactions = transactions.filter((t) => {
      const txDate = new Date(t.timestamp);
      return txDate.toDateString() === dateObj.toDateString();
    });

    const approved = dayTransactions.filter((t) => t.status === "approved");
    const rejected = dayTransactions.filter((t) => t.status === "rejected");

    const fuelTypeBreakdown = FUEL_TYPES.map((fuelType) => {
      const fuelTxns = approved.filter((t) => t.fuelType === fuelType.id);
      return {
        fuelType: fuelType.name,
        quantity: fuelTxns.reduce((sum, t) => sum + t.quantity, 0),
        amount: fuelTxns.reduce((sum, t) => sum + t.totalAmount, 0),
        transactions: fuelTxns.length,
      };
    });

    return {
      date,
      stationCode,
      totalTransactions: dayTransactions.length,
      approvedTransactions: approved.length,
      rejectedTransactions: rejected.length,
      totalAmount: approved.reduce((sum, t) => sum + t.totalAmount, 0),
      totalFuelQuantity: approved.reduce((sum, t) => sum + t.quantity, 0),
      fuelTypeBreakdown,
      hourlyBreakdown: generateHourlyBreakdown(approved),
    };
  };

  const generateHourlyBreakdown = (transactions: Transaction[]) => {
    const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      transactions: 0,
      amount: 0,
    }));

    transactions.forEach((t) => {
      const hour = new Date(t.timestamp).getHours();
      hourlyData[hour].transactions++;
      hourlyData[hour].amount += t.totalAmount;
    });

    return hourlyData;
  };

  const generateReportText = (report: DailyReport | ShiftReport): string => {
    const isShiftReport = "operatorId" in report;

    return `
════════════════════════════════════════
${isShiftReport ? "گزارش شیفت" : "گزارش روزانه"}
TUG MyFuel POS Terminal
════════════════════════════════════════

تاریخ: ${report.date}
کد جایگاه: ${report.stationCode}
${isShiftReport ? `اپراتور: ${(report as ShiftReport).operatorName}` : ""}
زمان گزارش: ${new Date().toLocaleString("fa-IR")}

────────────────────────────────────────
خلاصه تراکنش‌ها
────────────────────────────────────────

کل تراکنش‌ها: ${report.totalTransactions.toLocaleString("fa-IR")}
موفق: ${report.approvedTransactions.toLocaleString("fa-IR")}
ناموفق: ${report.rejectedTransactions.toLocaleString("fa-IR")}
درصد موفقیت: ${((report.approvedTransactions / report.totalTransactions) * 100).toFixed(1)}%

کل فروش: ${DISPLAY_FORMATS.CURRENCY.fa(report.totalAmount)}
کل سوخت: ${report.totalFuelQuantity.toFixed(2)} لیتر

────────────────────────────────────────
تفکیک بر اساس نوع سوخت
────────────────────────────────────────

${report.fuelTypeBreakdown
  .map(
    (fuel) => `
${fuel.fuelType}:
  تعداد: ${fuel.transactions.toLocaleString("fa-IR")}
  مقدار: ${fuel.quantity.toFixed(2)} لیتر
  فروش: ${DISPLAY_FORMATS.CURRENCY.fa(fuel.amount)}
`,
  )
  .join("")}

────────────────────────────────────────
تفکیک ساعتی (پیک‌ترین ساعات)
────────────────────────────────────────

${report.hourlyBreakdown
  .filter((h) => h.transactions > 0)
  .sort((a, b) => b.transactions - a.transactions)
  .slice(0, 5)
  .map(
    (h) =>
      `ساعت ${h.hour}:00 - ${h.transactions} تراکنش - ${DISPLAY_FORMATS.CURRENCY.fa(h.amount)}`,
  )
  .join("\n")}

════════════════════════════════════════
    `;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 space-x-reverse">
          <BarChart3 className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">گزارشات</h2>
            <p className="text-gray-600">آمار و گزارشات جایگاه</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <TouchButton
            variant="secondary"
            size="md"
            onClick={loadReports}
            disabled={isLoading}
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </TouchButton>
          {lastUpdated && (
            <span className="text-sm text-gray-500">
              آخرین بروزرسانی: {lastUpdated.toLocaleTimeString("fa-IR")}
            </span>
          )}
        </div>
      </div>

      {/* Report Type Selection */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-gray-100 rounded-lg">
        <TouchButton
          variant={reportType === "daily" ? "primary" : "secondary"}
          size="md"
          onClick={() => setReportType("daily")}
        >
          <Calendar className="w-4 h-4 ml-1" />
          روزانه
        </TouchButton>
        <TouchButton
          variant={reportType === "shift" ? "primary" : "secondary"}
          size="md"
          onClick={() => setReportType("shift")}
        >
          <Clock className="w-4 h-4 ml-1" />
          شیفت
        </TouchButton>
        <TouchButton
          variant={reportType === "current" ? "primary" : "secondary"}
          size="md"
          onClick={() => setReportType("current")}
        >
          <TrendingUp className="w-4 h-4 ml-1" />
          فعلی
        </TouchButton>
      </div>

      {/* Time Range Selection (for daily reports) */}
      {reportType === "daily" && (
        <div className="grid grid-cols-4 gap-2 p-1 bg-gray-50 rounded-lg">
          {(["today", "yesterday", "week", "month"] as TimeRange[]).map(
            (range) => (
              <TouchButton
                key={range}
                variant={timeRange === range ? "primary" : "secondary"}
                size="sm"
                onClick={() => setTimeRange(range)}
              >
                {range === "today" && "امروز"}
                {range === "yesterday" && "دیروز"}
                {range === "week" && "هفته"}
                {range === "month" && "ماه"}
              </TouchButton>
            ),
          )}
        </div>
      )}

      {/* Shift Controls */}
      {reportType === "shift" && operatorId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 space-x-reverse">
              <User className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">
                {currentShiftId ? "شیفت فعال" : "شیفت فعالی وجود ندارد"}
              </span>
            </div>
            <div className="flex space-x-2 space-x-reverse">
              {!currentShiftId ? (
                <TouchButton
                  variant="primary"
                  size="md"
                  onClick={startNewShift}
                >
                  شروع شیفت
                </TouchButton>
              ) : (
                <TouchButton
                  variant="danger"
                  size="md"
                  onClick={endCurrentShift}
                >
                  پایان شیفت
                </TouchButton>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Report Content */}
      {dailyReport && reportType === "daily" && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center space-x-2 space-x-reverse">
                <CreditCard className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">کل تراکنش‌ها</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {dailyReport.totalTransactions.toLocaleString("fa-IR")}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center space-x-2 space-x-reverse">
                <DollarSign className="w-6 h-6 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">کل فروش</p>
                  <p className="text-lg font-bold text-green-600">
                    {DISPLAY_FORMATS.CURRENCY.fa(dailyReport.totalAmount)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Fuel className="w-6 h-6 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600">کل سوخت</p>
                  <p className="text-xl font-bold text-orange-600">
                    {dailyReport.totalFuelQuantity.toFixed(1)} لیتر
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center space-x-2 space-x-reverse">
                <TrendingUp className="w-6 h-6 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">نرخ موفقیت</p>
                  <p className="text-xl font-bold text-purple-600">
                    {(
                      (dailyReport.approvedTransactions /
                        dailyReport.totalTransactions) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Fuel Type Breakdown */}
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              تفکیک بر اساس نوع سوخت
            </h3>
            <div className="space-y-3">
              {dailyReport.fuelTypeBreakdown.map((fuel, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: FUEL_TYPES.find(
                          (f) => f.name === fuel.fuelType,
                        )?.color,
                      }}
                    ></div>
                    <span className="font-medium">{fuel.fuelType}</span>
                  </div>
                  <div className="flex items-center space-x-4 space-x-reverse text-sm">
                    <span>{fuel.transactions} تراکنش</span>
                    <span>{fuel.quantity.toFixed(1)} لیتر</span>
                    <span className="font-bold">
                      {DISPLAY_FORMATS.CURRENCY.fa(fuel.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hourly Breakdown */}
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              نمودار ساعتی
            </h3>
            <div className="grid grid-cols-6 gap-2">
              {dailyReport.hourlyBreakdown.map((hour, index) => (
                <div key={index} className="text-center">
                  <div
                    className="bg-blue-600 rounded-t mb-1"
                    style={{
                      height: `${Math.max(4, (hour.transactions / Math.max(...dailyReport.hourlyBreakdown.map((h) => h.transactions))) * 60)}px`,
                    }}
                  ></div>
                  <div className="text-xs text-gray-600">{hour.hour}:00</div>
                  <div className="text-xs font-bold">{hour.transactions}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Download Report */}
      <div className="flex justify-center">
        <TouchButton
          variant="primary"
          size="lg"
          onClick={downloadReport}
          disabled={!dailyReport && !shiftReport}
        >
          <Download className="w-5 h-5 ml-2" />
          دانلود گزارش
        </TouchButton>
      </div>
    </div>
  );
};

export default ReportsDashboard;
