export const organizationService = {
  getDashboardData: async () => {
    return {
      balance: 15000,
      activeCards: 5,
      todayTransactions: 12,
      monthlySaving: 2500,
      recentTransactions: [
        { id: "1", amount: 50, station: "Station A", date: "2024-09-04" },
      ],
      alerts: [],
    };
  },
};
