import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, DollarSign, Fuel, Calculator } from "lucide-react";
import toast from "react-hot-toast";

const transactionSchema = z.object({
  cardNumber: z
    .string()
    .min(12, "شماره کارت باید حداقل 12 رقم باشد")
    .max(19, "شماره کارت نباید بیشتر از 19 رقم باشد")
    .regex(/^\d+$/, "شماره کارت باید فقط شامل اعداد باشد"),
  fuelType: z.enum(["GASOLINE_95", "GASOLINE_91", "DIESEL", "CNG"], {
    required_error: "انتخاب نوع سوخت اجباری است",
  }),
  quantity: z
    .number()
    .min(0.1, "مقدار سوخت باید بیشتر از 0.1 لیتر باشد")
    .max(200, "مقدار سوخت نباید بیشتر از 200 لیتر باشد"),
  unitPrice: z
    .number()
    .min(100, "قیمت واحد باید بیشتر از 100 ریال باشد")
    .max(100000, "قیمت واحد نباید بیشتر از 100,000 ریال باشد"),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  onSubmit: (
    data: TransactionFormData & {
      amount: number;
      stationCode: string;
      transactionRef: string;
    },
  ) => void;
  stationCode: string;
}

const TransactionForm: React.FC<TransactionFormProps> = ({
  onSubmit,
  stationCode,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [calculatedAmount, setCalculatedAmount] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      fuelType: "GASOLINE_95",
      unitPrice: 1500, // Default gasoline price
    },
  });

  const quantity = watch("quantity");
  const unitPrice = watch("unitPrice");
  const fuelType = watch("fuelType");

  // Calculate amount when quantity or unitPrice changes
  React.useEffect(() => {
    if (quantity && unitPrice) {
      const amount = Math.round(quantity * unitPrice);
      setCalculatedAmount(amount);
    }
  }, [quantity, unitPrice]);

  // Update unit price based on fuel type
  React.useEffect(() => {
    const defaultPrices = {
      GASOLINE_95: 1500,
      GASOLINE_91: 1300,
      DIESEL: 1000,
      CNG: 800,
    };
    setValue("unitPrice", defaultPrices[fuelType]);
  }, [fuelType, setValue]);

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, "$1-");
    return formatted;
  };

  const handleFormSubmit = async (data: TransactionFormData) => {
    if (calculatedAmount < 1000) {
      toast.error("مبلغ تراکنش باید حداقل 1000 ریال باشد");
      return;
    }

    setIsProcessing(true);

    try {
      const transactionRef = `TXN-${stationCode}-${Date.now()}`;

      await onSubmit({
        ...data,
        amount: calculatedAmount,
        stationCode,
        transactionRef,
      });

      // Reset form after submission
      reset();
      setCalculatedAmount(0);
      toast.success("تراکنش در حال پردازش است...");
    } catch (error) {
      toast.error("خطا در ارسال تراکنش");
    } finally {
      setIsProcessing(false);
    }
  };

  const fuelTypeOptions = [
    { value: "GASOLINE_95", label: "بنزین سوپر (95 اکتان)", icon: "⛽" },
    { value: "GASOLINE_91", label: "بنزین معمولی (91 اکتان)", icon: "⛽" },
    { value: "DIESEL", label: "گازوئیل", icon: "🚛" },
    { value: "CNG", label: "گاز طبیعی (CNG)", icon: "🚗" },
  ];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Card Number */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <CreditCard className="inline h-4 w-4 ml-1" />
          شماره کارت سوخت
        </label>
        <input
          {...register("cardNumber")}
          type="text"
          placeholder="1234-5678-9012-3456"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg tracking-wider"
          onChange={(e) => {
            const formatted = formatCardNumber(e.target.value);
            e.target.value = formatted;
            register("cardNumber").onChange(e);
          }}
          maxLength={23} // 16 digits + 3 dashes
        />
        {errors.cardNumber && (
          <p className="mt-1 text-sm text-red-600">
            {errors.cardNumber.message}
          </p>
        )}
      </div>

      {/* Fuel Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Fuel className="inline h-4 w-4 ml-1" />
          نوع سوخت
        </label>
        <div className="grid grid-cols-2 gap-3">
          {fuelTypeOptions.map((option) => (
            <label
              key={option.value}
              className="relative flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500"
            >
              <input
                {...register("fuelType")}
                type="radio"
                value={option.value}
                className="sr-only"
              />
              <div className="flex items-center space-x-3 space-x-reverse w-full">
                <span className="text-2xl">{option.icon}</span>
                <span className="text-sm font-medium text-gray-900">
                  {option.label}
                </span>
              </div>
              <div className="absolute top-2 left-2">
                <div className="w-4 h-4 border-2 border-gray-300 rounded-full peer-checked:border-blue-500 peer-checked:bg-blue-500"></div>
              </div>
            </label>
          ))}
        </div>
        {errors.fuelType && (
          <p className="mt-1 text-sm text-red-600">{errors.fuelType.message}</p>
        )}
      </div>

      {/* Quantity and Unit Price */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            مقدار (لیتر)
          </label>
          <input
            {...register("quantity", { valueAsNumber: true })}
            type="number"
            step="0.01"
            min="0.1"
            max="200"
            placeholder="0.00"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
          />
          {errors.quantity && (
            <p className="mt-1 text-sm text-red-600">
              {errors.quantity.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            قیمت واحد (ریال)
          </label>
          <input
            {...register("unitPrice", { valueAsNumber: true })}
            type="number"
            min="100"
            max="100000"
            placeholder="1500"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
          />
          {errors.unitPrice && (
            <p className="mt-1 text-sm text-red-600">
              {errors.unitPrice.message}
            </p>
          )}
        </div>
      </div>

      {/* Calculated Amount */}
      {calculatedAmount > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 space-x-reverse">
              <Calculator className="h-5 w-5 text-gray-600" />
              <span className="text-gray-700 font-medium">مبلغ کل:</span>
            </div>
            <span className="text-2xl font-bold text-blue-600">
              {calculatedAmount.toLocaleString()} ریال
            </span>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isProcessing || calculatedAmount === 0}
        className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-medium text-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isProcessing ? (
          <div className="flex items-center justify-center space-x-2 space-x-reverse">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>در حال پردازش...</span>
          </div>
        ) : (
          <div className="flex items-center justify-center space-x-2 space-x-reverse">
            <DollarSign className="h-5 w-5" />
            <span>پردازش تراکنش</span>
          </div>
        )}
      </button>

      {/* Help Text */}
      <div className="text-center text-sm text-gray-500">
        <p>لطفاً کارت سوخت را در دستگاه کارت‌خوان قرار دهید</p>
        <p>و اطلاعات درخواستی را تکمیل نمایید</p>
      </div>
    </form>
  );
};

export default TransactionForm;
