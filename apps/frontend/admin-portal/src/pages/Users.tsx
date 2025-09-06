import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users as UsersIcon,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  Shield,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Building2,
} from "lucide-react";
import toast from "react-hot-toast";
import { usersService } from "../services/users.service";
import { User, UserRole, UserQueryParams } from "@/types/api.types";
import { mockUsers, getPaginatedData, filterData } from "@/data/mockData";

interface UsersPageProps {}

const Users: React.FC<UsersPageProps> = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const queryClient = useQueryClient();

  // Mock data implementation
  const usersData = useMemo(() => {
    const filteredUsers = filterData(mockUsers, {
      search: searchTerm,
      role: roleFilter !== "ALL" ? roleFilter : undefined,
      isActive: statusFilter === "ALL" ? undefined : statusFilter === "ACTIVE",
    });
    return getPaginatedData(filteredUsers, currentPage, pageSize);
  }, [searchTerm, roleFilter, statusFilter, currentPage, pageSize]);

  const stats = {
    totalUsers: 4,
    activeUsers: 3,
    inactiveUsers: 1,
    roleBreakdown: {
      SUPER_ADMIN: 1,
      ADMIN: 0,
      ORGANIZATION_ADMIN: 1,
      ORGANIZATION_USER: 2,
    },
    recentActivity: {
      newUsersThisWeek: 0,
      newUsersThisMonth: 2,
      activeUsersToday: 2,
      lastLoginStats: {},
    },
    organizationBreakdown: [
      {
        organizationId: "org-1",
        organizationName: "PetroMax Solutions",
        userCount: 2,
      },
      {
        organizationId: "org-2",
        organizationName: "Fleet Fuel Co.",
        userCount: 1,
      },
    ],
  };

  const roles = [
    {
      id: "1",
      name: "SUPER_ADMIN",
      displayName: "Super Admin",
      description: "Full system access",
      permissions: [],
      isSystemRole: true,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "2",
      name: "ADMIN",
      displayName: "Admin",
      description: "Administrative access",
      permissions: [],
      isSystemRole: true,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "3",
      name: "ORGANIZATION_ADMIN",
      displayName: "Organization Admin",
      description: "Organization management",
      permissions: [],
      isSystemRole: true,
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "4",
      name: "ORGANIZATION_USER",
      displayName: "Organization User",
      description: "Basic user access",
      permissions: [],
      isSystemRole: true,
      createdAt: "",
      updatedAt: "",
    },
  ];

  const isLoading = false;
  const error = null;

  // Mock mutations
  const activateUserMutation = {
    mutate: (id: string) => {
      toast.success("User activated successfully");
    },
  };

  const deactivateUserMutation = {
    mutate: ({ id, reason }: { id: string; reason?: string }) => {
      toast.success("User deactivated successfully");
    },
  };

  const deleteUserMutation = {
    mutate: (id: string) => {
      toast.success("User deleted successfully");
    },
  };

  const resetPasswordMutation = {
    mutate: (id: string) => {
      toast.success(
        "Password reset successfully. Temporary password: TempPass123!",
      );
    },
  };

  const handleUserAction = async (action: string, user: User) => {
    switch (action) {
      case "activate":
        activateUserMutation.mutate(user.id);
        break;
      case "deactivate":
        deactivateUserMutation.mutate({ id: user.id });
        break;
      case "reset-password":
        if (
          window.confirm(
            "Are you sure you want to reset this user's password? They will receive a new temporary password.",
          )
        ) {
          resetPasswordMutation.mutate(user.id);
        }
        break;
      case "edit":
        // TODO: Open edit modal
        break;
      case "delete":
        if (
          window.confirm(
            "Are you sure you want to delete this user? This action cannot be undone.",
          )
        ) {
          deleteUserMutation.mutate(user.id);
        }
        break;
      case "permissions":
        // TODO: Open permissions modal
        break;
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case "SUPER_ADMIN":
        return "bg-red-100 text-red-800";
      case "ADMIN":
        return "bg-purple-100 text-purple-800";
      case "ORGANIZATION_ADMIN":
        return "bg-blue-100 text-blue-800";
      case "ORGANIZATION_USER":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleText = (role: UserRole) => {
    return role
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getStatusIcon = (isActive: boolean, lastLoginAt?: string) => {
    if (!isActive) {
      return <UserX className="h-4 w-4 text-red-600" />;
    }

    if (!lastLoginAt) {
      return <Clock className="h-4 w-4 text-yellow-600" />;
    }

    const lastLogin = new Date(lastLoginAt);
    const daysSinceLogin = Math.floor(
      (Date.now() - lastLogin.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysSinceLogin > 30) {
      return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    }

    return <CheckCircle className="h-4 w-4 text-green-600" />;
  };

  const formatLastLogin = (lastLoginAt?: string) => {
    if (!lastLoginAt) return "Never";

    const lastLogin = new Date(lastLoginAt);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60),
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 24 * 7) return `${Math.floor(diffInHours / 24)}d ago`;
    if (diffInHours < 24 * 30)
      return `${Math.floor(diffInHours / (24 * 7))}w ago`;

    return lastLogin.toLocaleDateString();
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
            <span className="text-red-800">
              Failed to load users. Please try again.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <UsersIcon className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Users Management
            </h1>
            <p className="text-gray-600">
              Manage system users, roles, and permissions
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <Mail className="h-5 w-5" />
            <span>Invite User</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Plus className="h-5 w-5" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalUsers}
                </p>
              </div>
              <UsersIcon className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.activeUsers}
                </p>
              </div>
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">New This Month</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.recentActivity.newUsersThisMonth}
                </p>
              </div>
              <Plus className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Today</p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.recentActivity.activeUsersToday}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-orange-600" />
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Roles</option>
              {roles?.map((role) => (
                <option key={role.id} value={role.name}>
                  {role.displayName}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Filter className="h-4 w-4" />
              <span>More Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading users...</p>
          </div>
        ) : usersData && usersData.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Organization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Login
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {usersData.items.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={selectedUsers.includes(user.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers([...selectedUsers, user.id]);
                          } else {
                            setSelectedUsers(
                              selectedUsers.filter((id) => id !== user.id),
                            );
                          }
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {user.firstName.charAt(0)}
                            {user.lastName.charAt(0)}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}
                      >
                        {getRoleText(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.organizationName ? (
                        <div className="flex items-center space-x-2">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-900">
                            {user.organizationName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(user.isActive, user.lastLoginAt)}
                        <span
                          className={`text-sm ${user.isActive ? "text-green-600" : "text-red-600"}`}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatLastLogin(user.lastLoginAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        {user.isActive ? (
                          <button
                            onClick={() => handleUserAction("deactivate", user)}
                            className="text-red-600 hover:text-red-900"
                            title="Deactivate User"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUserAction("activate", user)}
                            className="text-green-600 hover:text-green-900"
                            title="Activate User"
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() =>
                            handleUserAction("reset-password", user)
                          }
                          className="text-blue-600 hover:text-blue-900"
                          title="Reset Password"
                        >
                          <Shield className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleUserAction("permissions", user)}
                          className="text-purple-600 hover:text-purple-900"
                          title="Manage Permissions"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleUserAction("edit", user)}
                          className="text-gray-600 hover:text-gray-900"
                          title="Edit User"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <div className="relative">
                          <button className="text-gray-400 hover:text-gray-600">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center">
            <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No users found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding a new user to the system.
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </button>
            </div>
          </div>
        )}

        {/* Pagination */}
        {usersData && usersData.pagination.totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-50 border-t">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {(currentPage - 1) * pageSize + 1} to{" "}
                {Math.min(currentPage * pageSize, usersData.pagination.total)}{" "}
                of {usersData.pagination.total} results
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={!usersData.pagination.hasPrev}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {usersData.pagination.totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage(
                      Math.min(
                        usersData.pagination.totalPages,
                        currentPage + 1,
                      ),
                    )
                  }
                  disabled={!usersData.pagination.hasNext}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Users;
