// Enhanced Main App Component with Complete POS Terminal Functionality

import React, { useState, useEffect, useCallback } from "react";
import { Toaster } from "react-hot-toast";
import {
  Fuel,
  Settings,
  BarChart3,
  LogOut,
  AlertTriangle,
  Wifi,
  WifiOff,
  Volume2,
  VolumeX,
  Maximize,
  Shield,
  Menu,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

// Import enhanced components
import EnhancedStationLogin from "./components/auth/EnhancedStationLogin";
import EnhancedTransactionForm from "./components/transaction/EnhancedTransactionForm";
import EnhancedTransactionStatus from "./components/transaction/EnhancedTransactionStatus";
import TransactionHistory from "./components/TransactionHistory";
import ReportsDashboard from "./components/reports/ReportsDashboard";
import ReceiptGenerator from "./components/receipt/ReceiptGenerator";
import CardScanner from "./components/scanner/CardScanner";
import TouchButton from "./components/ui/TouchButton";

// Import types and services
import {
  AuthSession,
  Transaction,
  SystemSettings,
  OfflineTransaction,
  ScannerResult,
} from "./types";
import {
  KEYBOARD_SHORTCUTS,
  DEFAULT_SETTINGS,
  SOUND_EFFECTS,
  TIMEOUTS,
} from "./constants";
import apiService from "./services/api";
import storageService from "./services/storage";
import {
  mockAuthSession,
  mockTransactions,
  mockSystemSettings,
  mockProcessTransaction,
  mockGetTransactionHistory,
} from "./data/mockData";

import "./styles/globals.css";

type AppScreen = "transaction" | "reports" | "settings" | "receipt";

function EnhancedApp() {
  // Core state
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [currentTransaction, setCurrentTransaction] =
    useState<Transaction | null>(null);
  const [transactionHistory, setTransactionHistory] = useState<Transaction[]>(
    [],
  );

  // UI state
  const [currentScreen, setCurrentScreen] = useState<AppScreen>("transaction");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // System state
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineTransactions, setOfflineTransactions] = useState<
    OfflineTransaction[]
  >([]);
  const [autoLogoutTimer, setAutoLogoutTimer] = useState<NodeJS.Timeout | null>(
    null,
  );

  // Scanner state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerCallback, setScannerCallback] = useState<
    ((result: ScannerResult) => void) | null
  >(null);

  // Initialize app
  useEffect(() => {
    initializeApp();
    setupEventListeners();

    return () => {
      if (autoLogoutTimer) {
        clearTimeout(autoLogoutTimer);
      }
    };
  }, []);

  // Auto-logout management
  useEffect(() => {
    if (authSession) {
      resetAutoLogoutTimer();
    }
  }, [authSession, settings.autoLogoutMinutes]);

  const initializeApp = () => {
    // Load saved settings or use mock settings
    const savedSettings = storageService.getSettings() || mockSystemSettings;
    setSettings(savedSettings);

    // Load transaction history or use mock data
    const history = storageService.getTransactionHistory() || mockTransactions;
    setTransactionHistory(history);

    // Load offline transactions
    const offline = storageService.getOfflineTransactions();
    setOfflineTransactions(offline);

    // Check for saved session or use mock session for demo
    const savedSession = storageService.getAuthSession();
    if (savedSession && savedSession.isAuthenticated) {
      setAuthSession(savedSession);
      apiService.updateAuthSession(savedSession);

      // Try to sync offline transactions
      if (isOnline && offline.length > 0) {
        syncOfflineTransactions();
      }
    } else {
      // Use mock session for demo purposes
      setAuthSession(mockAuthSession);
      apiService.updateAuthSession(mockAuthSession);
    }
  };

  const setupEventListeners = () => {
    // Online/offline detection
    window.addEventListener("online", () => {
      setIsOnline(true);
      toast.success("Internet connection restored");
      syncOfflineTransactions();
    });

    window.addEventListener("offline", () => {
      setIsOnline(false);
      toast.error("Internet disconnected - Offline mode active");
    });

    // Keyboard shortcuts
    window.addEventListener("keydown", handleKeyboardShortcuts);

    // Activity detection for auto-logout
    const activityEvents = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
    ];
    activityEvents.forEach((event) => {
      document.addEventListener(event, resetAutoLogoutTimer, true);
    });

    // Cleanup
    return () => {
      window.removeEventListener("keydown", handleKeyboardShortcuts);
      activityEvents.forEach((event) => {
        document.removeEventListener(event, resetAutoLogoutTimer, true);
      });
    };
  };

  const handleKeyboardShortcuts = useCallback(
    (event: KeyboardEvent) => {
      const shortcut = KEYBOARD_SHORTCUTS.find((s) => {
        const keys = s.key.split("+");
        if (keys.length === 1) {
          return event.key === keys[0] && !event.altKey && !event.ctrlKey;
        } else if (keys.length === 2) {
          const [modifier, key] = keys;
          return (
            (modifier === "Alt" && event.altKey && event.key === key) ||
            (modifier === "Ctrl" && event.ctrlKey && event.key === key)
          );
        }
        return false;
      });

      if (shortcut && authSession) {
        event.preventDefault();
        handleShortcutAction(shortcut.action);
      }
    },
    [authSession],
  );

  const handleShortcutAction = (action: string) => {
    switch (action) {
      case "new_transaction":
        setCurrentScreen("transaction");
        setCurrentTransaction(null);
        break;
      case "open_scanner":
        setIsScannerOpen(true);
        break;
      case "open_reports":
        setCurrentScreen("reports");
        break;
      case "open_settings":
        setCurrentScreen("settings");
        break;
      case "refresh":
        window.location.reload();
        break;
      case "emergency_stop":
        handleEmergencyStop();
        break;
      case "lock_screen":
        handleLockScreen();
        break;
      case "toggle_fullscreen":
        toggleFullscreen();
        break;
      case "system_info":
        showSystemInfo();
        break;
      case "cancel":
        handleCancel();
        break;
      case "logout":
        handleLogout();
        break;
    }

    playSound("click");
  };

  const resetAutoLogoutTimer = () => {
    if (autoLogoutTimer) {
      clearTimeout(autoLogoutTimer);
    }

    if (authSession && settings.autoLogoutMinutes > 0) {
      const timer = setTimeout(
        () => {
          toast.error("Session expired - Auto logout");
          handleLogout();
        },
        settings.autoLogoutMinutes * 60 * 1000,
      );

      setAutoLogoutTimer(timer);
    }
  };

  const syncOfflineTransactions = async () => {
    if (!isOnline || offlineTransactions.length === 0) return;

    try {
      const pendingTransactions = offlineTransactions.filter(
        (t) => t.syncStatus === "pending",
      );
      if (pendingTransactions.length === 0) return;

      const result =
        await apiService.syncOfflineTransactions(pendingTransactions);

      // Update sync status based on results
      pendingTransactions.forEach((transaction) => {
        storageService.updateOfflineTransaction(transaction.id, {
          syncStatus: "synced",
          lastAttempt: new Date(),
        });
      });

      // Refresh offline transactions
      const updated = storageService.getOfflineTransactions();
      setOfflineTransactions(updated);

      toast.success(
        `${pendingTransactions.length} offline transactions synced`,
      );
    } catch (error) {
      toast.error("Error syncing offline transactions");
    }
  };

  const handleLogin = (session: AuthSession) => {
    setAuthSession(session);
    storageService.saveAuthSession(session);
    apiService.updateAuthSession(session);

    // Load transaction history for this session
    const history = storageService.getTransactionHistory();
    setTransactionHistory(history);

    playSound("success");
  };

  const handleLogout = () => {
    if (autoLogoutTimer) {
      clearTimeout(autoLogoutTimer);
    }

    setAuthSession(null);
    setCurrentTransaction(null);
    setCurrentScreen("transaction");
    setTransactionHistory([]);

    storageService.clearAuthSession();
    apiService.updateAuthSession(null);

    playSound("click");
  };

  const handleTransactionSubmit = async (
    transactionData: Omit<Transaction, "id" | "status" | "timestamp">,
  ) => {
    const transaction: Transaction = {
      id: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...transactionData,
      status: "processing",
      timestamp: new Date(),
    };

    setCurrentTransaction(transaction);

    try {
      if (isOnline) {
        // Online transaction - use mock processing
        const processedTransaction =
          await mockProcessTransaction(transactionData);
        setCurrentTransaction(processedTransaction);

        // Add to history
        const newHistory = [
          processedTransaction,
          ...transactionHistory.slice(0, 99),
        ];
        setTransactionHistory(newHistory);
        storageService.saveTransactionHistory(newHistory);

        if (processedTransaction.status === "approved") {
          playSound("success");
          toast.success("Transaction completed successfully");
        } else {
          playSound("error");
          toast.error(
            "Transaction rejected: " + processedTransaction.errorMessage,
          );
        }
      } else {
        // Offline transaction
        const offlineTransaction: OfflineTransaction = {
          ...transaction,
          status: "pending",
          syncStatus: "pending",
          attempts: 0,
        };

        storageService.saveOfflineTransaction(offlineTransaction);
        setOfflineTransactions((prev) => [...prev, offlineTransaction]);

        setCurrentTransaction({ ...transaction, status: "pending" });
        toast.info("Transaction saved to offline queue");
        playSound("warning");
      }
    } catch (error) {
      const failedTransaction = {
        ...transaction,
        status: "rejected" as const,
        errorMessage: "Transaction processing error",
      };
      setCurrentTransaction(failedTransaction);
      toast.error("Transaction processing error");
      playSound("error");
    }
  };

  const handleNewTransaction = () => {
    setCurrentTransaction(null);
    setCurrentScreen("transaction");
  };

  const handleScanResult = (result: ScannerResult) => {
    if (scannerCallback) {
      scannerCallback(result);
      setScannerCallback(null);
    }
    setIsScannerOpen(false);
    playSound("scan");
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleEmergencyStop = () => {
    setCurrentTransaction(null);
    toast.error("Emergency stop activated", { duration: 5000 });
    playSound("error");
  };

  const handleLockScreen = () => {
    handleLogout();
    toast.info("Screen locked");
  };

  const handleCancel = () => {
    if (currentTransaction) {
      setCurrentTransaction(null);
    } else {
      setCurrentScreen("transaction");
    }
  };

  const showSystemInfo = () => {
    const info = `
Version: 1.0.0
Status: ${isOnline ? "Online" : "Offline"}
Offline Transactions: ${offlineTransactions.length}
Date: ${new Date().toLocaleString("en-US")}
    `.trim();

    toast(info, { duration: 5000 });
  };

  const playSound = (
    type: "success" | "error" | "warning" | "click" | "scan",
  ) => {
    if (!settings.soundEnabled) return;

    try {
      const audioMap = {
        success: SOUND_EFFECTS.SUCCESS,
        error: SOUND_EFFECTS.ERROR,
        warning: SOUND_EFFECTS.WARNING,
        click: SOUND_EFFECTS.CLICK,
        scan: SOUND_EFFECTS.SCAN,
      };

      const audio = new Audio(audioMap[type]);
      audio.volume = 0.3;
      audio.play().catch(console.warn);
    } catch (error) {
      console.warn("Could not play sound:", error);
    }
  };

  const toggleSound = () => {
    const newSettings = { ...settings, soundEnabled: !settings.soundEnabled };
    setSettings(newSettings);
    storageService.saveSettings(newSettings);
    toast.success(
      newSettings.soundEnabled ? "Sound enabled" : "Sound disabled",
    );
  };

  if (!authSession) {
    return <EnhancedStationLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Left side - Logo and Station Info */}
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg">
                <Fuel className="h-6 w-6 text-white" />
              </div>
              <div className="text-right">
                <h1 className="text-xl font-bold text-gray-900">
                  TUG Fuel POS System
                </h1>
                <p className="text-sm text-gray-600">
                  {authSession.stationInfo.name}
                </p>
              </div>
            </div>

            {/* Center - Navigation */}
            <div className="hidden md:flex items-center space-x-2 space-x-reverse">
              <TouchButton
                variant={
                  currentScreen === "transaction" ? "primary" : "secondary"
                }
                size="md"
                onClick={() => setCurrentScreen("transaction")}
              >
                Transaction
              </TouchButton>
              <TouchButton
                variant={currentScreen === "reports" ? "primary" : "secondary"}
                size="md"
                onClick={() => setCurrentScreen("reports")}
              >
                Reports
              </TouchButton>
              <TouchButton
                variant={currentScreen === "settings" ? "primary" : "secondary"}
                size="md"
                onClick={() => setCurrentScreen("settings")}
              >
                Settings
              </TouchButton>
            </div>

            {/* Right side - Status and Controls */}
            <div className="flex items-center space-x-4 space-x-reverse">
              {/* Status Indicators */}
              <div className="flex items-center space-x-2 space-x-reverse">
                {isOnline ? (
                  <Wifi className="w-5 h-5 text-green-600" />
                ) : (
                  <WifiOff className="w-5 h-5 text-red-600" />
                )}

                {offlineTransactions.length > 0 && (
                  <div className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                    {offlineTransactions.length} Offline
                  </div>
                )}
              </div>

              {/* Quick Controls */}
              <div className="hidden md:flex items-center space-x-2 space-x-reverse">
                <TouchButton
                  variant="secondary"
                  size="sm"
                  onClick={toggleSound}
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </TouchButton>

                <TouchButton
                  variant="secondary"
                  size="sm"
                  onClick={toggleFullscreen}
                >
                  <Maximize className="w-4 h-4" />
                </TouchButton>
              </div>

              {/* Station Info */}
              <div className="text-left text-sm">
                <div className="text-gray-600">
                  Code: {authSession.stationInfo.code}
                </div>
                <div className="text-gray-600">
                  {new Date().toLocaleDateString("en-US")} -{" "}
                  {new Date().toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>

              {/* Mobile Menu Button */}
              <TouchButton
                variant="secondary"
                size="md"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </TouchButton>

              {/* Logout Button */}
              <TouchButton
                variant="secondary"
                size="md"
                onClick={handleLogout}
                className="hidden md:flex"
              >
                <LogOut className="w-4 h-4 ml-1" />
                Logout
              </TouchButton>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 p-4">
            <div className="space-y-2">
              <TouchButton
                variant={
                  currentScreen === "transaction" ? "primary" : "secondary"
                }
                size="md"
                fullWidth
                onClick={() => {
                  setCurrentScreen("transaction");
                  setIsMobileMenuOpen(false);
                }}
              >
                New Transaction
              </TouchButton>
              <TouchButton
                variant={currentScreen === "reports" ? "primary" : "secondary"}
                size="md"
                fullWidth
                onClick={() => {
                  setCurrentScreen("reports");
                  setIsMobileMenuOpen(false);
                }}
              >
                Reports
              </TouchButton>
              <TouchButton
                variant="danger"
                size="md"
                fullWidth
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 ml-1" />
                Logout
              </TouchButton>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentScreen === "transaction" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Transaction Form or Status */}
            <div className="lg:col-span-2">
              {!currentTransaction ? (
                <div className="bg-white rounded-xl shadow-lg p-8">
                  <EnhancedTransactionForm
                    onSubmit={handleTransactionSubmit}
                    stationCode={authSession.stationInfo.code}
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  <EnhancedTransactionStatus
                    transaction={currentTransaction}
                    onNewTransaction={handleNewTransaction}
                    onShowReceipt={() => setCurrentScreen("receipt")}
                  />
                  {currentTransaction.status === "approved" &&
                    currentScreen === "receipt" && (
                      <ReceiptGenerator
                        transaction={currentTransaction}
                        stationInfo={authSession.stationInfo}
                        onClose={() => setCurrentScreen("transaction")}
                      />
                    )}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Station Info */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Station Information
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Station Name:</span>
                    <span className="font-medium">
                      {authSession.stationInfo.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Station Code:</span>
                    <span className="font-medium">
                      {authSession.stationInfo.code}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">
                      {authSession.stationInfo.phone}
                    </span>
                  </div>
                  {authSession.operatorName && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Operator:</span>
                      <span className="font-medium">
                        {authSession.operatorName}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* System Status */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  System Status
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Connection:</span>
                    <div
                      className={`flex items-center space-x-1 space-x-reverse ${isOnline ? "text-green-600" : "text-red-600"}`}
                    >
                      {isOnline ? (
                        <Wifi className="w-4 h-4" />
                      ) : (
                        <WifiOff className="w-4 h-4" />
                      )}
                      <span className="font-medium">
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Sound:</span>
                    <div
                      className={`flex items-center space-x-1 space-x-reverse ${settings.soundEnabled ? "text-green-600" : "text-gray-600"}`}
                    >
                      {settings.soundEnabled ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                      <span className="font-medium">
                        {settings.soundEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  </div>

                  {offlineTransactions.length > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Offline:</span>
                      <span className="font-medium text-orange-600">
                        {offlineTransactions.length} transactions
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentScreen === "reports" && (
          <ReportsDashboard
            stationCode={authSession.stationInfo.code}
            operatorId={authSession.operatorId}
          />
        )}

        {currentScreen === "settings" && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              System Settings
            </h2>
            <p className="text-gray-600">Settings page under development...</p>
          </div>
        )}

        {/* Transaction History */}
        {currentScreen === "transaction" && transactionHistory.length > 0 && (
          <div className="mt-8">
            <TransactionHistory
              transactions={transactionHistory.slice(0, 10)}
            />
          </div>
        )}
      </main>

      {/* Card Scanner Modal */}
      <CardScanner
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleScanResult}
      />

      {/* Emergency Button (Always Visible) */}
      <div className="fixed bottom-4 left-4 z-50">
        <TouchButton
          variant="danger"
          size="lg"
          onClick={handleEmergencyStop}
          className="shadow-xl"
        >
          <AlertTriangle className="w-6 h-6" />
          <span className="hidden md:inline mr-2">Emergency</span>
        </TouchButton>
      </div>
    </div>
  );
}

export default EnhancedApp;
