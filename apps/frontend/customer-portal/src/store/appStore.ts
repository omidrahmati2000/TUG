import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Card,
  Transaction,
  Notification,
  Analytics,
  UserPreferences,
} from "../types";

interface AppState {
  // UI State
  theme: "light" | "dark";
  language: "en" | "fa";
  sidebarCollapsed: boolean;

  // Data State
  cards: Card[];
  transactions: Transaction[];
  notifications: Notification[];
  analytics: Analytics | null;

  // Loading States
  cardsLoading: boolean;
  transactionsLoading: boolean;
  notificationsLoading: boolean;
  analyticsLoading: boolean;

  // Actions
  setTheme: (theme: "light" | "dark") => void;
  setLanguage: (language: "en" | "fa") => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Data Actions
  setCards: (cards: Card[]) => void;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  setTransactions: (transactions: Transaction[]) => void;
  addTransactions: (transactions: Transaction[]) => void;
  setNotifications: (notifications: Notification[]) => void;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
  removeNotification: (notificationId: string) => void;
  setAnalytics: (analytics: Analytics) => void;

  // Loading Actions
  setCardsLoading: (loading: boolean) => void;
  setTransactionsLoading: (loading: boolean) => void;
  setNotificationsLoading: (loading: boolean) => void;
  setAnalyticsLoading: (loading: boolean) => void;

  // Preferences
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // UI State
      theme: "light",
      language: "en",
      sidebarCollapsed: false,

      // Data State
      cards: [],
      transactions: [],
      notifications: [],
      analytics: null,

      // Loading States
      cardsLoading: false,
      transactionsLoading: false,
      notificationsLoading: false,
      analyticsLoading: false,

      // Actions
      setTheme: (theme) => {
        set({ theme });
        document.documentElement.setAttribute("data-theme", theme);
      },

      setLanguage: (language) => {
        set({ language });
        document.documentElement.setAttribute(
          "dir",
          language === "fa" ? "rtl" : "ltr",
        );
      },

      toggleSidebar: () => {
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
      },

      setSidebarCollapsed: (collapsed) => {
        set({ sidebarCollapsed: collapsed });
      },

      // Data Actions
      setCards: (cards) => set({ cards }),

      updateCard: (cardId, updates) => {
        set((state) => ({
          cards: state.cards.map((card) =>
            card.id === cardId ? { ...card, ...updates } : card,
          ),
        }));
      },

      setTransactions: (transactions) => set({ transactions }),

      addTransactions: (newTransactions) => {
        set((state) => ({
          transactions: [...state.transactions, ...newTransactions],
        }));
      },

      setNotifications: (notifications) => set({ notifications }),

      markNotificationAsRead: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === notificationId
              ? {
                  ...notification,
                  isRead: true,
                  readAt: new Date().toISOString(),
                }
              : notification,
          ),
        }));
      },

      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((notification) => ({
            ...notification,
            isRead: true,
            readAt: new Date().toISOString(),
          })),
        }));
      },

      removeNotification: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.filter(
            (notification) => notification.id !== notificationId,
          ),
        }));
      },

      setAnalytics: (analytics) => set({ analytics }),

      // Loading Actions
      setCardsLoading: (loading) => set({ cardsLoading: loading }),
      setTransactionsLoading: (loading) =>
        set({ transactionsLoading: loading }),
      setNotificationsLoading: (loading) =>
        set({ notificationsLoading: loading }),
      setAnalyticsLoading: (loading) => set({ analyticsLoading: loading }),

      updatePreferences: (preferences) => {
        if (preferences.theme) {
          get().setTheme(preferences.theme);
        }
        if (preferences.language) {
          get().setLanguage(preferences.language);
        }
      },
    }),
    {
      name: "tug-app-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    },
  ),
);
