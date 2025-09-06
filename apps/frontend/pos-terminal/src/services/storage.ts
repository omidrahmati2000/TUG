// Local Storage Service for Offline Functionality

import {
  AuthSession,
  Transaction,
  SystemSettings,
  OfflineTransaction,
} from "../types";
import { STORAGE_KEYS, DEFAULT_SETTINGS } from "../constants";

class StorageService {
  // Auth session management
  saveAuthSession(session: AuthSession): void {
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    } catch (error) {
      console.error("Failed to save auth session:", error);
    }
  }

  getAuthSession(): AuthSession | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
      if (data) {
        const session = JSON.parse(data);
        // Reconstitute date objects
        if (session.shiftStartTime) {
          session.shiftStartTime = new Date(session.shiftStartTime);
        }
        return session;
      }
    } catch (error) {
      console.error("Failed to get auth session:", error);
    }
    return null;
  }

  clearAuthSession(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  }

  // Settings management
  saveSettings(settings: SystemSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error("Failed to save settings:", error);
    }
  }

  getSettings(): SystemSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (data) {
        const settings = JSON.parse(data);
        // Merge with defaults to handle new settings
        return { ...DEFAULT_SETTINGS, ...settings };
      }
    } catch (error) {
      console.error("Failed to get settings:", error);
    }
    return DEFAULT_SETTINGS;
  }

  // Offline transactions management
  saveOfflineTransaction(transaction: OfflineTransaction): void {
    try {
      const transactions = this.getOfflineTransactions();
      transactions.push(transaction);
      localStorage.setItem(
        STORAGE_KEYS.OFFLINE_TRANSACTIONS,
        JSON.stringify(transactions),
      );
    } catch (error) {
      console.error("Failed to save offline transaction:", error);
    }
  }

  getOfflineTransactions(): OfflineTransaction[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.OFFLINE_TRANSACTIONS);
      if (data) {
        const transactions = JSON.parse(data);
        // Reconstitute date objects
        return transactions.map((t: any) => ({
          ...t,
          timestamp: new Date(t.timestamp),
          lastAttempt: t.lastAttempt ? new Date(t.lastAttempt) : undefined,
        }));
      }
    } catch (error) {
      console.error("Failed to get offline transactions:", error);
    }
    return [];
  }

  updateOfflineTransaction(
    transactionId: string,
    updates: Partial<OfflineTransaction>,
  ): void {
    try {
      const transactions = this.getOfflineTransactions();
      const index = transactions.findIndex((t) => t.id === transactionId);
      if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updates };
        localStorage.setItem(
          STORAGE_KEYS.OFFLINE_TRANSACTIONS,
          JSON.stringify(transactions),
        );
      }
    } catch (error) {
      console.error("Failed to update offline transaction:", error);
    }
  }

  removeOfflineTransaction(transactionId: string): void {
    try {
      const transactions = this.getOfflineTransactions();
      const filtered = transactions.filter((t) => t.id !== transactionId);
      localStorage.setItem(
        STORAGE_KEYS.OFFLINE_TRANSACTIONS,
        JSON.stringify(filtered),
      );
    } catch (error) {
      console.error("Failed to remove offline transaction:", error);
    }
  }

  clearOfflineTransactions(): void {
    localStorage.removeItem(STORAGE_KEYS.OFFLINE_TRANSACTIONS);
  }

  // Transaction history (cache)
  saveTransactionHistory(transactions: Transaction[]): void {
    try {
      const limitedHistory = transactions.slice(0, 100); // Keep only last 100 transactions
      localStorage.setItem(
        STORAGE_KEYS.TRANSACTION_HISTORY,
        JSON.stringify(limitedHistory),
      );
    } catch (error) {
      console.error("Failed to save transaction history:", error);
    }
  }

  getTransactionHistory(): Transaction[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTION_HISTORY);
      if (data) {
        const transactions = JSON.parse(data);
        // Reconstitute date objects
        return transactions.map((t: any) => ({
          ...t,
          timestamp: new Date(t.timestamp),
        }));
      }
    } catch (error) {
      console.error("Failed to get transaction history:", error);
    }
    return [];
  }

  addTransactionToHistory(transaction: Transaction): void {
    try {
      const history = this.getTransactionHistory();
      history.unshift(transaction); // Add to beginning
      this.saveTransactionHistory(history);
    } catch (error) {
      console.error("Failed to add transaction to history:", error);
    }
  }

  // General utility methods
  clearAllData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  }

  exportData(): string {
    try {
      const data = {
        settings: this.getSettings(),
        offlineTransactions: this.getOfflineTransactions(),
        transactionHistory: this.getTransactionHistory(),
        exportedAt: new Date().toISOString(),
      };
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error("Failed to export data:", error);
      return "";
    }
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);

      if (data.settings) {
        this.saveSettings(data.settings);
      }

      if (data.offlineTransactions) {
        localStorage.setItem(
          STORAGE_KEYS.OFFLINE_TRANSACTIONS,
          JSON.stringify(data.offlineTransactions),
        );
      }

      if (data.transactionHistory) {
        this.saveTransactionHistory(data.transactionHistory);
      }

      return true;
    } catch (error) {
      console.error("Failed to import data:", error);
      return false;
    }
  }

  // Storage quota management
  getStorageInfo(): { used: number; quota: number; available: number } {
    if ("storage" in navigator && "estimate" in navigator.storage) {
      navigator.storage.estimate().then((estimate) => {
        return {
          used: estimate.usage || 0,
          quota: estimate.quota || 0,
          available: (estimate.quota || 0) - (estimate.usage || 0),
        };
      });
    }

    // Fallback estimation
    let used = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length;
      }
    }

    return {
      used,
      quota: 5 * 1024 * 1024, // Estimate 5MB
      available: 5 * 1024 * 1024 - used,
    };
  }

  isStorageAvailable(): boolean {
    try {
      const test = "test";
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      return false;
    }
  }

  cleanupOldData(): void {
    try {
      // Clean up old offline transactions (older than 7 days)
      const transactions = this.getOfflineTransactions();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const recentTransactions = transactions.filter(
        (t) => t.timestamp > sevenDaysAgo || t.syncStatus !== "synced",
      );

      if (recentTransactions.length !== transactions.length) {
        localStorage.setItem(
          STORAGE_KEYS.OFFLINE_TRANSACTIONS,
          JSON.stringify(recentTransactions),
        );
      }

      // Clean up old transaction history (keep only last 50)
      const history = this.getTransactionHistory();
      if (history.length > 50) {
        this.saveTransactionHistory(history.slice(0, 50));
      }
    } catch (error) {
      console.error("Failed to cleanup old data:", error);
    }
  }
}

// Singleton instance
export const storageService = new StorageService();
export default storageService;
