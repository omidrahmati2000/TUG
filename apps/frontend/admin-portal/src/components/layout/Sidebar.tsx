import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Receipt,
  MapPin,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Fuel,
  LogOut,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  badge?: string;
  submenu?: NavItem[];
}

const navigation: NavItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    label: "Organizations",
    icon: Building2,
    href: "/organizations",
    badge: "New",
  },
  {
    label: "Users",
    icon: Users,
    href: "/users",
  },
  {
    label: "Cards",
    icon: CreditCard,
    href: "/cards",
  },
  {
    label: "Transactions",
    icon: Receipt,
    href: "/transactions",
  },
  {
    label: "Petrol Stations",
    icon: Fuel,
    href: "/stations",
  },
  {
    label: "Reports",
    icon: BarChart3,
    href: "/reports",
    submenu: [
      {
        label: "Financial Report",
        icon: BarChart3,
        href: "/reports/financial",
      },
      { label: "Usage Report", icon: BarChart3, href: "/reports/usage" },
      { label: "Audit Log", icon: BarChart3, href: "/reports/audit" },
    ],
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/settings",
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [expandedSubmenu, setExpandedSubmenu] = useState<string | null>(null);

  const handleSubmenuToggle = (href: string) => {
    setExpandedSubmenu(expandedSubmenu === href ? null : href);
  };

  const isActive = (href: string) => {
    return (
      location.pathname === href || location.pathname.startsWith(href + "/")
    );
  };

  const sidebarVariants = {
    expanded: { width: 280 },
    collapsed: { width: 80 },
  };

  const contentVariants = {
    expanded: { opacity: 1, display: "block" },
    collapsed: { opacity: 0, display: "none" },
  };

  return (
    <motion.div
      className="fixed left-0 top-0 z-50 h-full bg-white/95 backdrop-blur-xl border-r border-white/20 shadow-2xl"
      initial={collapsed ? "collapsed" : "expanded"}
      animate={collapsed ? "collapsed" : "expanded"}
      variants={sidebarVariants}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/20">
        <motion.div
          className="flex items-center space-x-3"
          variants={contentVariants}
          animate={collapsed ? "collapsed" : "expanded"}
          transition={{ duration: 0.2 }}
        >
          <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Fuel className="w-7 h-7 text-white" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                TUG MyFuel
              </h1>
              <p className="text-sm text-gray-600 font-medium">Admin Portal</p>
            </div>
          )}
        </motion.div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <motion.div
            variants={contentVariants}
            animate={collapsed ? "collapsed" : "expanded"}
            className={cn(!collapsed && "flex-1")}
          >
            {!collapsed && user && (
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user.fullName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {user.email}
                </p>
                <Badge variant="secondary" className="mt-1 text-xs">
                  {user.role.replace("_", " ").toUpperCase()}
                </Badge>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <div key={item.href}>
            <NavItem
              item={item}
              collapsed={collapsed}
              isActive={isActive(item.href)}
              hasSubmenu={!!item.submenu}
              isExpanded={expandedSubmenu === item.href}
              onSubmenuToggle={() => handleSubmenuToggle(item.href)}
            />

            {/* Submenu */}
            {item.submenu && expandedSubmenu === item.href && !collapsed && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="ml-4 mt-1 space-y-1"
              >
                {item.submenu.map((subItem) => (
                  <NavItem
                    key={subItem.href}
                    item={subItem}
                    collapsed={false}
                    isActive={isActive(subItem.href)}
                    isSubmenu
                  />
                ))}
              </motion.div>
            )}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          variant="ghost"
          onClick={logout}
          className={cn(
            "w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20",
            collapsed && "px-3",
          )}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span className="ml-3">Logout</span>}
        </Button>
      </div>
    </motion.div>
  );
};

interface NavItemProps {
  item: NavItem;
  collapsed: boolean;
  isActive: boolean;
  isSubmenu?: boolean;
  hasSubmenu?: boolean;
  isExpanded?: boolean;
  onSubmenuToggle?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({
  item,
  collapsed,
  isActive,
  isSubmenu = false,
  hasSubmenu = false,
  isExpanded = false,
  onSubmenuToggle,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    if (hasSubmenu) {
      e.preventDefault();
      onSubmenuToggle?.();
    }
  };

  const content = (
    <div
      className={cn(
        "flex items-center justify-between w-full p-3 rounded-lg transition-colors",
        isActive
          ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300"
          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800",
        collapsed && "px-3",
        isSubmenu && "text-sm py-2",
      )}
      onClick={handleClick}
    >
      <div className="flex items-center space-x-3">
        <item.icon className={cn("w-5 h-5", isSubmenu && "w-4 h-4")} />
        {!collapsed && <span>{item.label}</span>}
      </div>

      {!collapsed && (
        <div className="flex items-center space-x-2">
          {item.badge && (
            <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
              {item.badge}
            </Badge>
          )}
          {hasSubmenu && (
            <ChevronRight
              className={cn(
                "w-4 h-4 transition-transform",
                isExpanded && "rotate-90",
              )}
            />
          )}
        </div>
      )}
    </div>
  );

  if (hasSubmenu) {
    return <div className="cursor-pointer">{content}</div>;
  }

  return (
    <Link to={item.href} className="block">
      {content}
    </Link>
  );
};
