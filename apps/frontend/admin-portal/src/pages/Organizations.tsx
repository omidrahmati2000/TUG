import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  Download,
  Eye,
  MoreHorizontal,
  TrendingUp,
  Users,
  CreditCard,
  DollarSign,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { OrganizationForm } from "@/components/organizations/OrganizationForm";
import { Organization, OrganizationStatus } from "@/types/organization.types";
import { formatCurrency, formatDate, exportToCSV } from "@/lib/utils";
import toast from "react-hot-toast";

const Organizations: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrganizationStatus | "ALL">(
    "ALL",
  );
  const [selectedOrganization, setSelectedOrganization] =
    useState<Organization | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [organizationToDelete, setOrganizationToDelete] =
    useState<Organization | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
    totalBalance: 0,
    totalCards: 0,
  });

  // Mock data - replace with actual API calls
  const mockOrganizations: Organization[] = [
    {
      id: "org_1",
      name: "Petro Express Ltd",
      displayName: "Petro Express",
      email: "admin@petro-express.com",
      phone: "+1 (555) 123-4567",
      taxId: "TX-123456789",
      registrationNumber: "REG-001",
      website: "https://petro-express.com",
      industry: "Transportation & Logistics",
      status: OrganizationStatus.ACTIVE,
      balance: 125000,
      availableBalance: 120000,
      reservedBalance: 5000,
      currency: "USD",
      address: {
        street1: "123 Business Street",
        street2: "Suite 100",
        city: "New York",
        state: "NY",
        postalCode: "10001",
        country: "United States",
      },
      contact: {
        fullName: "John Smith",
        title: "Fleet Manager",
        email: "john.smith@petro-express.com",
        phone: "+1 (555) 123-4567",
        department: "Operations",
      },
      settings: {
        currency: "USD",
        timezone: "America/New_York",
        language: "en",
        emailNotifications: true,
        smsNotifications: true,
      },
      limits: {
        dailySpendingLimit: 5000,
        weeklySpendingLimit: 25000,
        monthlySpendingLimit: 100000,
        maxCards: 50,
      },
      createdAt: "2024-01-15T00:00:00Z",
      updatedAt: "2024-01-15T00:00:00Z",
    },
    {
      id: "org_2",
      name: "FuelCorp Industries",
      displayName: "FuelCorp",
      email: "contact@fuelcorp.com",
      phone: "+1 (555) 987-6543",
      status: OrganizationStatus.ACTIVE,
      balance: 250000,
      availableBalance: 240000,
      reservedBalance: 10000,
      currency: "USD",
      address: {
        street1: "456 Industrial Ave",
        city: "Houston",
        state: "TX",
        postalCode: "77001",
        country: "United States",
      },
      contact: {
        fullName: "Sarah Johnson",
        title: "Operations Director",
        email: "sarah.j@fuelcorp.com",
        phone: "+1 (555) 987-6543",
      },
      settings: {
        currency: "USD",
        timezone: "America/Chicago",
        language: "en",
        emailNotifications: true,
        smsNotifications: false,
      },
      limits: {
        dailySpendingLimit: 10000,
        weeklySpendingLimit: 50000,
        monthlySpendingLimit: 200000,
        maxCards: 100,
      },
      createdAt: "2024-02-01T00:00:00Z",
      updatedAt: "2024-02-01T00:00:00Z",
    },
    {
      id: "org_3",
      name: "Metro Logistics Co",
      email: "info@metro-logistics.com",
      phone: "+1 (555) 456-7890",
      status: OrganizationStatus.SUSPENDED,
      balance: 15000,
      availableBalance: 12000,
      reservedBalance: 3000,
      currency: "USD",
      address: {
        street1: "789 Metro Blvd",
        city: "Chicago",
        state: "IL",
        postalCode: "60601",
        country: "United States",
      },
      contact: {
        fullName: "Mike Davis",
        title: "Transport Manager",
        email: "mike.d@metro-logistics.com",
        phone: "+1 (555) 456-7890",
      },
      settings: {
        currency: "USD",
        timezone: "America/Chicago",
        language: "en",
        emailNotifications: true,
        smsNotifications: true,
      },
      createdAt: "2024-03-10T00:00:00Z",
      updatedAt: "2024-03-10T00:00:00Z",
    },
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setOrganizations(mockOrganizations);

      // Calculate stats
      const totalBalance = mockOrganizations.reduce(
        (sum, org) => sum + org.balance,
        0,
      );
      const active = mockOrganizations.filter(
        (org) => org.status === OrganizationStatus.ACTIVE,
      ).length;
      const inactive = mockOrganizations.filter(
        (org) => org.status === OrganizationStatus.INACTIVE,
      ).length;
      const suspended = mockOrganizations.filter(
        (org) => org.status === OrganizationStatus.SUSPENDED,
      ).length;

      setStats({
        total: mockOrganizations.length,
        active,
        inactive,
        suspended,
        totalBalance,
        totalCards: 245, // Mock total cards
      });

      setLoading(false);
    }, 1000);
  }, []);

  const filteredOrganizations = organizations.filter((org) => {
    const matchesSearch =
      org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.contact.fullName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || org.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusVariant = (status: OrganizationStatus) => {
    switch (status) {
      case OrganizationStatus.ACTIVE:
        return "success";
      case OrganizationStatus.INACTIVE:
        return "secondary";
      case OrganizationStatus.SUSPENDED:
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusIcon = (status: OrganizationStatus) => {
    switch (status) {
      case OrganizationStatus.ACTIVE:
        return <CheckCircle className="w-4 h-4" />;
      case OrganizationStatus.INACTIVE:
        return <Clock className="w-4 h-4" />;
      case OrganizationStatus.SUSPENDED:
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const handleCreateOrganization = () => {
    setSelectedOrganization(null);
    setIsFormOpen(true);
  };

  const handleEditOrganization = (org: Organization) => {
    setSelectedOrganization(org);
    setIsFormOpen(true);
  };

  const handleDeleteOrganization = (org: Organization) => {
    setOrganizationToDelete(org);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmitOrganization = async (data: Partial<Organization>) => {
    try {
      if (selectedOrganization) {
        // Update existing organization
        const updatedOrgs = organizations.map((org) =>
          org.id === selectedOrganization.id ? { ...org, ...data } : org,
        );
        setOrganizations(updatedOrgs);
        toast.success("Organization updated successfully");
      } else {
        // Create new organization
        const newOrg: Organization = {
          id: `org_${Date.now()}`,
          ...(data as Organization),
          balance: 0,
          availableBalance: 0,
          reservedBalance: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setOrganizations([...organizations, newOrg]);
        toast.success("Organization created successfully");
      }
    } catch (error) {
      toast.error("Failed to save organization");
    }
  };

  const confirmDeleteOrganization = async () => {
    if (!organizationToDelete) return;

    try {
      const updatedOrgs = organizations.filter(
        (org) => org.id !== organizationToDelete.id,
      );
      setOrganizations(updatedOrgs);
      setIsDeleteDialogOpen(false);
      setOrganizationToDelete(null);
      toast.success("Organization deleted successfully");
    } catch (error) {
      toast.error("Failed to delete organization");
    }
  };

  const exportOrganizations = () => {
    const exportData = organizations.map((org) => ({
      name: org.name,
      email: org.email,
      phone: org.phone,
      status: org.status,
      balance: org.balance,
      contact: org.contact.fullName,
      createdAt: formatDate(org.createdAt),
    }));

    exportToCSV(exportData, "organizations.csv");
    toast.success("Organizations exported successfully");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
        <span className="ml-3 text-gray-600">Loading organizations...</span>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Building2 className="w-8 h-8 mr-3 text-blue-600" />
            Organizations Management
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Manage and monitor all registered organizations in your system.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={exportOrganizations}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button
            onClick={handleCreateOrganization}
            className="bg-gradient-to-r from-blue-600 to-purple-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Organization
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Organizations
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.total}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">12%</span>
              <span className="text-gray-500 ml-1">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Active Organizations
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.active}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <span className="text-gray-500">
                {((stats.active / stats.total) * 100).toFixed(1)}% of total
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Balance
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(stats.totalBalance)}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">8.5%</span>
              <span className="text-gray-500 ml-1">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Cards
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalCards}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">15%</span>
              <span className="text-gray-500 ml-1">from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filters & Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search organizations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as OrganizationStatus | "ALL")
              }
              className="px-3 py-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value={OrganizationStatus.ACTIVE}>Active</option>
              <option value={OrganizationStatus.INACTIVE}>Inactive</option>
              <option value={OrganizationStatus.SUSPENDED}>Suspended</option>
            </select>

            <div className="flex items-center text-sm text-gray-600">
              Showing {filteredOrganizations.length} of {organizations.length}{" "}
              organizations
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Organizations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Organizations</CardTitle>
          <CardDescription>
            Complete list of all organizations with their details and status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredOrganizations.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                No organizations found
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                {searchTerm
                  ? "No organizations match your search criteria."
                  : "Get started by creating your first organization."}
              </p>
              {!searchTerm && (
                <Button onClick={handleCreateOrganization} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Organization
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Organization</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrganizations.map((org) => (
                    <TableRow
                      key={org.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {org.displayName || org.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {org.industry}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1 text-sm">
                            <Mail className="w-3 h-3 text-gray-400" />
                            <span>{org.email}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-sm">
                            <Phone className="w-3 h-3 text-gray-400" />
                            <span>{org.phone}</span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={getStatusVariant(org.status)}
                          className="flex items-center space-x-1 w-fit"
                        >
                          {getStatusIcon(org.status)}
                          <span>{org.status.replace("_", " ")}</span>
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {formatCurrency(org.balance)}
                          </p>
                          <p className="text-xs text-gray-500">
                            Available: {formatCurrency(org.availableBalance)}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="text-sm text-gray-500">
                        {formatDate(org.createdAt)}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditOrganization(org)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteOrganization(org)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Organization Form Dialog */}
      <OrganizationForm
        organization={selectedOrganization}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSubmitOrganization}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span>Confirm Deletion</span>
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{organizationToDelete?.name}"?
              This action cannot be undone and will permanently remove all
              associated data.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-4 mt-6">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDeleteOrganization}>
              Delete Organization
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default Organizations;
