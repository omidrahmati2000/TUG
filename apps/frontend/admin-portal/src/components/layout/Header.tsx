import React from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Search,
  Menu,
  Sun,
  Moon,
  Globe,
  RefreshCw,
  CheckCircle,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface HeaderProps {
  sidebarCollapsed: boolean;
  onSidebarToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  sidebarCollapsed,
  onSidebarToggle,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [notifications] = React.useState([
    {
      id: 1,
      type: "success",
      message: "Transaction processed successfully",
      time: "2m ago",
    },
    {
      id: 2,
      type: "warning",
      message: "Low balance alert for Org ABC",
      time: "5m ago",
    },
    { id: 3, type: "info", message: "New card issued", time: "10m ago" },
  ]);

  const handleRefresh = () => {
    // Implement refresh logic
    window.location.reload();
  };

  return (
    <motion.header
      className={cn(
        "fixed top-0 right-0 z-40 h-20 bg-white/90 backdrop-blur-xl border-b border-white/20 shadow-xl transition-all duration-300",
        sidebarCollapsed ? "left-20" : "left-72",
      )}
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between h-full px-6">
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onSidebarToggle}
            className="lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* Search Bar */}
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search organizations, cards, transactions..."
              className="pl-10 w-80 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* System Status */}
          <div className="hidden lg:flex items-center space-x-2 text-sm">
            <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Language Toggle */}
          <Button variant="ghost" size="sm" className="hidden lg:flex">
            <Globe className="w-4 h-4 mr-2" />
            EN
          </Button>

          {/* Refresh Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            className="hidden lg:flex"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="p-2"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </Button>

          {/* Notifications */}
          <div className="relative">
            <Button variant="ghost" size="sm" className="p-2 relative">
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {notifications.length}
                </Badge>
              )}
            </Button>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-3 pl-4 border-l border-gray-200 dark:border-gray-700">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {user?.fullName || "Admin User"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.role.replace("_", " ") || "Administrator"}
              </p>
            </div>
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};
