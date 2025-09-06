import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  User,
  CreditCard,
  DollarSign,
  Calendar,
  FileText,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Organization, OrganizationStatus } from "@/types/organization.types";

const organizationSchema = z.object({
  name: z.string().min(2, "Organization name must be at least 2 characters"),
  displayName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  taxId: z.string().optional(),
  registrationNumber: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  industry: z.string().optional(),
  status: z.nativeEnum(OrganizationStatus),

  // Address
  street1: z.string().min(1, "Street address is required"),
  street2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  postalCode: z.string().min(1, "Postal code is required"),
  country: z.string().min(1, "Country is required"),

  // Contact
  contactFullName: z.string().min(1, "Contact name is required"),
  contactTitle: z.string().min(1, "Contact title is required"),
  contactEmail: z.string().email("Invalid contact email"),
  contactPhone: z.string().min(10, "Contact phone must be at least 10 digits"),
  contactAlternativePhone: z.string().optional(),
  contactDepartment: z.string().optional(),

  // Settings
  currency: z.string().default("USD"),
  timezone: z.string().default("UTC"),
  language: z.string().default("en"),

  // Limits
  dailySpendingLimit: z.number().min(0).optional(),
  weeklySpendingLimit: z.number().min(0).optional(),
  monthlySpendingLimit: z.number().min(0).optional(),
  maxCards: z.number().min(1).optional(),

  notes: z.string().optional(),
});

type OrganizationFormData = z.infer<typeof organizationSchema>;

interface OrganizationFormProps {
  organization?: Organization;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Organization>) => Promise<void>;
}

export const OrganizationForm: React.FC<OrganizationFormProps> = ({
  organization,
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<OrganizationFormData>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      name: organization?.name || "",
      displayName: organization?.displayName || "",
      email: organization?.email || "",
      phone: organization?.phone || "",
      taxId: organization?.taxId || "",
      registrationNumber: organization?.registrationNumber || "",
      website: organization?.website || "",
      industry: organization?.industry || "",
      status: organization?.status || OrganizationStatus.ACTIVE,

      street1: organization?.address?.street1 || "",
      street2: organization?.address?.street2 || "",
      city: organization?.address?.city || "",
      state: organization?.address?.state || "",
      postalCode: organization?.address?.postalCode || "",
      country: organization?.address?.country || "USA",

      contactFullName: organization?.contact?.fullName || "",
      contactTitle: organization?.contact?.title || "",
      contactEmail: organization?.contact?.email || "",
      contactPhone: organization?.contact?.phone || "",
      contactAlternativePhone: organization?.contact?.alternativePhone || "",
      contactDepartment: organization?.contact?.department || "",

      currency: organization?.settings?.currency || "USD",
      timezone: organization?.settings?.timezone || "UTC",
      language: organization?.settings?.language || "en",

      dailySpendingLimit: organization?.limits?.dailySpendingLimit || undefined,
      weeklySpendingLimit:
        organization?.limits?.weeklySpendingLimit || undefined,
      monthlySpendingLimit:
        organization?.limits?.monthlySpendingLimit || undefined,
      maxCards: organization?.limits?.maxCards || undefined,

      notes: organization?.notes || "",
    },
  });

  const handleSubmit = async (data: OrganizationFormData) => {
    setIsSubmitting(true);
    try {
      const organizationData: Partial<Organization> = {
        ...organization,
        name: data.name,
        displayName: data.displayName,
        email: data.email,
        phone: data.phone,
        taxId: data.taxId,
        registrationNumber: data.registrationNumber,
        website: data.website,
        industry: data.industry,
        status: data.status,
        address: {
          street1: data.street1,
          street2: data.street2 || "",
          city: data.city,
          state: data.state,
          postalCode: data.postalCode,
          country: data.country,
        },
        contact: {
          fullName: data.contactFullName,
          title: data.contactTitle,
          email: data.contactEmail,
          phone: data.contactPhone,
          alternativePhone: data.contactAlternativePhone,
          department: data.contactDepartment,
        },
        settings: {
          currency: data.currency,
          timezone: data.timezone,
          language: data.language,
          emailNotifications: true,
          smsNotifications: true,
        },
        limits: {
          dailySpendingLimit: data.dailySpendingLimit,
          weeklySpendingLimit: data.weeklySpendingLimit,
          monthlySpendingLimit: data.monthlySpendingLimit,
          maxCards: data.maxCards,
        },
        notes: data.notes,
      };

      await onSubmit(organizationData);
      onClose();
      form.reset();
    } catch (error) {
      console.error("Failed to submit organization:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Building2 className="w-5 h-5" />
            <span>
              {organization ? "Edit Organization" : "Create New Organization"}
            </span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="w-4 h-4" />
                <span>Basic Information</span>
              </CardTitle>
              <CardDescription>
                Basic organization details and identification
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Organization Name *
                </label>
                <Input
                  {...form.register("name")}
                  placeholder="Acme Corporation"
                />
                {form.formState.errors.name && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Display Name
                </label>
                <Input
                  {...form.register("displayName")}
                  placeholder="ACME Corp"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Email *
                </label>
                <Input
                  {...form.register("email")}
                  type="email"
                  placeholder="contact@acmecorp.com"
                />
                {form.formState.errors.email && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Phone *
                </label>
                <Input
                  {...form.register("phone")}
                  placeholder="+1 (555) 123-4567"
                />
                {form.formState.errors.phone && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Tax ID</label>
                <Input {...form.register("taxId")} placeholder="12-3456789" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Registration Number
                </label>
                <Input
                  {...form.register("registrationNumber")}
                  placeholder="REG123456"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Website
                </label>
                <Input
                  {...form.register("website")}
                  placeholder="https://acmecorp.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Industry
                </label>
                <Input
                  {...form.register("industry")}
                  placeholder="Transportation & Logistics"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select
                  {...form.register("status")}
                  className="w-full p-2 border rounded-md"
                >
                  <option value={OrganizationStatus.ACTIVE}>Active</option>
                  <option value={OrganizationStatus.INACTIVE}>Inactive</option>
                  <option value={OrganizationStatus.SUSPENDED}>
                    Suspended
                  </option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>Address Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Street Address *
                </label>
                <Input
                  {...form.register("street1")}
                  placeholder="123 Business Street"
                />
                {form.formState.errors.street1 && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.street1.message}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Street Address 2
                </label>
                <Input {...form.register("street2")} placeholder="Suite 100" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">City *</label>
                <Input {...form.register("city")} placeholder="New York" />
                {form.formState.errors.city && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.city.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  State *
                </label>
                <Input {...form.register("state")} placeholder="NY" />
                {form.formState.errors.state && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.state.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Postal Code *
                </label>
                <Input {...form.register("postalCode")} placeholder="10001" />
                {form.formState.errors.postalCode && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.postalCode.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Country *
                </label>
                <Input
                  {...form.register("country")}
                  placeholder="United States"
                />
                {form.formState.errors.country && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.country.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Contact Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Contact Name *
                </label>
                <Input
                  {...form.register("contactFullName")}
                  placeholder="John Doe"
                />
                {form.formState.errors.contactFullName && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.contactFullName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Contact Title *
                </label>
                <Input
                  {...form.register("contactTitle")}
                  placeholder="Fleet Manager"
                />
                {form.formState.errors.contactTitle && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.contactTitle.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Contact Email *
                </label>
                <Input
                  {...form.register("contactEmail")}
                  type="email"
                  placeholder="john.doe@acmecorp.com"
                />
                {form.formState.errors.contactEmail && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.contactEmail.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Contact Phone *
                </label>
                <Input
                  {...form.register("contactPhone")}
                  placeholder="+1 (555) 123-4567"
                />
                {form.formState.errors.contactPhone && (
                  <p className="text-red-500 text-xs mt-1">
                    {form.formState.errors.contactPhone.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Alternative Phone
                </label>
                <Input
                  {...form.register("contactAlternativePhone")}
                  placeholder="+1 (555) 987-6543"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Department
                </label>
                <Input
                  {...form.register("contactDepartment")}
                  placeholder="Fleet Operations"
                />
              </div>
            </CardContent>
          </Card>

          {/* Limits & Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="w-4 h-4" />
                  <span>Spending Limits</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Daily Spending Limit
                  </label>
                  <Input
                    {...form.register("dailySpendingLimit", {
                      valueAsNumber: true,
                    })}
                    type="number"
                    placeholder="1000"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Weekly Spending Limit
                  </label>
                  <Input
                    {...form.register("weeklySpendingLimit", {
                      valueAsNumber: true,
                    })}
                    type="number"
                    placeholder="5000"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Monthly Spending Limit
                  </label>
                  <Input
                    {...form.register("monthlySpendingLimit", {
                      valueAsNumber: true,
                    })}
                    type="number"
                    placeholder="20000"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Maximum Cards
                  </label>
                  <Input
                    {...form.register("maxCards", { valueAsNumber: true })}
                    type="number"
                    placeholder="100"
                    min="1"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="w-4 h-4" />
                  <span>Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Currency
                  </label>
                  <select
                    {...form.register("currency")}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="CAD">CAD - Canadian Dollar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Timezone
                  </label>
                  <select
                    {...form.register("timezone")}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Language
                  </label>
                  <select
                    {...form.register("language")}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="fa">Persian</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>Notes</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                {...form.register("notes")}
                className="w-full p-3 border rounded-md resize-none"
                rows={4}
                placeholder="Additional notes or comments about this organization..."
              />
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isSubmitting ? (
                <>Loading...</>
              ) : organization ? (
                "Update Organization"
              ) : (
                "Create Organization"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
