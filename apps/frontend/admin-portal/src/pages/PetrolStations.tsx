import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Fuel,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Power,
  PowerOff,
  Settings,
  MapPin,
  Globe,
  Key,
  RefreshCw,
  Eye,
  EyeOff,
  Activity,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { petrolStationsService } from "../services/petrol-stations.service";
import { PetrolStation, PetrolStationQueryParams } from "@/types/api.types";
import {
  mockPetrolStations,
  mockPetrolStationStats,
  getPaginatedData,
  filterData,
} from "@/data/mockData";

interface PetrolStationsPageProps {}

const PetrolStations: React.FC<PetrolStationsPageProps> = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE" | "MAINTENANCE"
  >("ALL");
  const [showApiKeys, setShowApiKeys] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [selectedStations, setSelectedStations] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const queryClient = useQueryClient();

  // Mock data implementation
  const stationsData = useMemo(() => {
    const filteredStations = filterData(mockPetrolStations, {
      search: searchTerm,
      status: statusFilter !== "ALL" ? statusFilter : undefined,
    });
    return getPaginatedData(filteredStations, currentPage, pageSize);
  }, [searchTerm, statusFilter, currentPage, pageSize]);

  const stats = mockPetrolStationStats;
  const isLoading = false;
  const error = null;

  // Mock mutations with toast notifications
  const activateMutation = {
    mutate: (id: string) => {
      toast.success("Station activated successfully");
    },
  };

  const deactivateMutation = {
    mutate: ({ id, reason }: { id: string; reason?: string }) => {
      toast.success("Station deactivated successfully");
    },
  };

  const maintenanceMutation = {
    mutate: ({ id, reason }: { id: string; reason?: string }) => {
      toast.success("Station set to maintenance mode");
    },
  };

  const regenerateApiKeyMutation = {
    mutate: (id: string) => {
      toast.success("API key regenerated successfully");
    },
  };

  const toggleApiKeyVisibility = (stationId: string) => {
    setShowApiKeys((prev) => ({
      ...prev,
      [stationId]: !prev[stationId],
    }));
  };

  const handleStationAction = async (
    action: string,
    station: PetrolStation,
  ) => {
    switch (action) {
      case "activate":
        activateMutation.mutate(station.id);
        break;
      case "deactivate":
        deactivateMutation.mutate({ id: station.id });
        break;
      case "maintenance":
        maintenanceMutation.mutate({ id: station.id });
        break;
      case "regenerate-api":
        if (
          window.confirm(
            "Are you sure you want to regenerate the API key? The old key will become invalid.",
          )
        ) {
          regenerateApiKeyMutation.mutate(station.id);
        }
        break;
      case "edit":
        // TODO: Open edit modal
        break;
      case "delete":
        // TODO: Implement delete with confirmation
        break;
    }
  };

  const getStatusColor = (status: PetrolStation["status"]) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "INACTIVE":
        return "bg-red-100 text-red-800";
      case "MAINTENANCE":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: PetrolStation["status"]) => {
    switch (status) {
      case "ACTIVE":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "INACTIVE":
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case "MAINTENANCE":
        return <Activity className="h-4 w-4 text-yellow-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatApiKey = (apiKey: string, show: boolean) => {
    if (!show) {
      return "••••••••••••••••••••••••••••••••";
    }
    return apiKey;
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
            <span className="text-red-800">
              Failed to load petrol stations. Please try again.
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
          <Fuel className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Petrol Stations
            </h1>
            <p className="text-gray-600">
              Manage fuel station locations and configurations
            </p>
          </div>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="h-5 w-5" />
          <span>Add Station</span>
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Stations</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.totalStations}
                </p>
              </div>
              <Fuel className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.activeStations}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today's Transactions</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.totalTransactionsToday}
                </p>
              </div>
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today's Amount</p>
                <p className="text-2xl font-bold text-orange-600">
                  ${stats.totalAmountToday.toLocaleString()}
                </p>
              </div>
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold">$</span>
              </div>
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
                placeholder="Search stations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="MAINTENANCE">Maintenance</option>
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

      {/* Stations List */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading stations...</p>
          </div>
        ) : stationsData && stationsData.items.length > 0 ? (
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
                    Station
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    API Key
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
                {stationsData.items.map((station) => (
                  <tr key={station.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={selectedStations.includes(station.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStations([
                              ...selectedStations,
                              station.id,
                            ]);
                          } else {
                            setSelectedStations(
                              selectedStations.filter(
                                (id) => id !== station.id,
                              ),
                            );
                          }
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {station.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          Code: {station.stationCode}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(station.status)}
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(station.status)}`}
                        >
                          {station.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <div>
                          <div className="text-sm text-gray-900">
                            {station.address.substring(0, 30)}...
                          </div>
                          <div className="text-xs text-gray-500">
                            {station.latitude.toFixed(4)},{" "}
                            {station.longitude.toFixed(4)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                          {formatApiKey(
                            station.apiKey,
                            showApiKeys[station.id],
                          )}
                        </code>
                        <button
                          onClick={() => toggleApiKeyVisibility(station.id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          {showApiKeys[station.id] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(station.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        {station.status === "ACTIVE" ? (
                          <button
                            onClick={() =>
                              handleStationAction("deactivate", station)
                            }
                            className="text-red-600 hover:text-red-900"
                            title="Deactivate"
                          >
                            <PowerOff className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              handleStationAction("activate", station)
                            }
                            className="text-green-600 hover:text-green-900"
                            title="Activate"
                          >
                            <Power className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() =>
                            handleStationAction("regenerate-api", station)
                          }
                          className="text-blue-600 hover:text-blue-900"
                          title="Regenerate API Key"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleStationAction("edit", station)}
                          className="text-gray-600 hover:text-gray-900"
                          title="Edit"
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
            <Fuel className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No stations found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding a new petrol station.
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Station
              </button>
            </div>
          </div>
        )}

        {/* Pagination */}
        {stationsData && stationsData.pagination.totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-50 border-t">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {(currentPage - 1) * pageSize + 1} to{" "}
                {Math.min(
                  currentPage * pageSize,
                  stationsData.pagination.total,
                )}{" "}
                of {stationsData.pagination.total} results
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={!stationsData.pagination.hasPrev}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {stationsData.pagination.totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage(
                      Math.min(
                        stationsData.pagination.totalPages,
                        currentPage + 1,
                      ),
                    )
                  }
                  disabled={!stationsData.pagination.hasNext}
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

export default PetrolStations;
