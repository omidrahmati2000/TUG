import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { MainLayout } from "@/components/layout/MainLayout";
import { Dashboard } from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Organizations from "@/pages/Organizations";
import PetrolStations from "@/pages/PetrolStations";
import Users from "@/pages/Users";

// Placeholder components for pages not yet fully implemented

const Cards = () => (
  <div className="p-6">
    <h1 className="text-3xl font-bold">Cards Management</h1>
    <p className="text-gray-600 mt-2">Manage fuel cards and card operations</p>
    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <p className="text-yellow-800">
        This page is under development. Full functionality coming soon.
      </p>
    </div>
  </div>
);

const Transactions = () => (
  <div className="p-6">
    <h1 className="text-3xl font-bold">Transactions</h1>
    <p className="text-gray-600 mt-2">View and manage transaction history</p>
    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <p className="text-yellow-800">
        This page is under development. Full functionality coming soon.
      </p>
    </div>
  </div>
);

// Placeholder removed - replaced with actual PetrolStations component

const Reports = () => (
  <div className="p-6">
    <h1 className="text-3xl font-bold">Reports & Analytics</h1>
    <p className="text-gray-600 mt-2">
      Generate reports and view system analytics
    </p>
    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <p className="text-yellow-800">
        This page is under development. Full functionality coming soon.
      </p>
    </div>
  </div>
);

const Settings = () => (
  <div className="p-6">
    <h1 className="text-3xl font-bold">Settings</h1>
    <p className="text-gray-600 mt-2">System settings and configuration</p>
    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <p className="text-yellow-800">
        This page is under development. Full functionality coming soon.
      </p>
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/organizations" element={<Organizations />} />
        <Route path="/users" element={<Users />} />
        <Route path="/cards" element={<Cards />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/stations" element={<PetrolStations />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/reports/*" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/login" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </MainLayout>
  );
};
