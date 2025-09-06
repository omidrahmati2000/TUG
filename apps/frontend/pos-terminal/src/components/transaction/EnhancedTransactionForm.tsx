// Enhanced Transaction Form with Touch-Optimized Interface

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Fuel,
  Calculator,
  QrCode,
  Scan,
  Zap,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import TouchButton from "../ui/TouchButton";
import TouchInput from "../ui/TouchInput";
import {
  Transaction,
  TransactionRequest,
  FuelType,
  CardValidationResult,
} from "../../types";
import { FUEL_TYPES, VALIDATION_RULES, DISPLAY_FORMATS } from "../../constants";
import apiService from "../../services/api";

// Validation schema
const transactionSchema = z.object({
  cardNumber: z
    .string()
    .min(
      VALIDATION_RULES.CARD_NUMBER.minLength,
      "شماره کارت باید حداقل ۱۶ رقم باشد",
    )
    .max(
      VALIDATION_RULES.CARD_NUMBER.maxLength,
      "شماره کارت نباید بیش از ۱۹ رقم باشد",
    )
    .regex(
      VALIDATION_RULES.CARD_NUMBER.pattern,
      "شماره کارت فقط باید شامل اعداد باشد",
    ),
  fuelType: z.string().min(1, "نوع سوخت را انتخاب کنید"),
  inputMode: z.enum(["amount", "quantity"]),
  amount: z
    .number()
    .min(VALIDATION_RULES.AMOUNT.min, "حداقل مبلغ ۱۰,۰۰۰ ریال است")
    .max(VALIDATION_RULES.AMOUNT.max, "حداکثر مبلغ ۵,۰۰۰,۰۰۰ ریال است"),
  quantity: z
    .number()
    .min(VALIDATION_RULES.QUANTITY.min, "حداقل مقدار ۱ لیتر است")
    .max(VALIDATION_RULES.QUANTITY.max, "حداکثر مقدار ۲۰۰ لیتر است"),
});

interface EnhancedTransactionFormProps {
  onSubmit: (
    transaction: Omit<Transaction, "id" | "status" | "timestamp">,
  ) => void;
  stationCode: string;
}

type InputMode = "amount" | "quantity";
type FormStep = "card" | "fuel" | "amount" | "confirm";

const EnhancedTransactionForm: React.FC<EnhancedTransactionFormProps> = ({
  onSubmit,
  stationCode,
}) => {
  const [currentStep, setCurrentStep] = useState<FormStep>("card");
  const [inputMode, setInputMode] = useState<InputMode>("amount");
  const [selectedFuel, setSelectedFuel] = useState<FuelType | null>(null);
  const [cardValidation, setCardValidation] =
    useState<CardValidationResult | null>(null);
  const [isValidatingCard, setIsValidatingCard] = useState(false);
  const [calculatedValues, setCalculatedValues] = useState({
    amount: 0,
    quantity: 0,
  });

  const form = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      cardNumber: "",
      fuelType: "",
      inputMode: "amount" as InputMode,
      amount: 0,
      quantity: 0,
    },
    mode: "onChange",
  });

  const {
    watch,
    setValue,
    formState: { isValid },
  } = form;
  const watchedValues = watch();

  // Update calculated values when inputs change
  useEffect(() => {
    if (selectedFuel) {
      if (inputMode === "amount" && watchedValues.amount > 0) {
        const quantity = watchedValues.amount / selectedFuel.unitPrice;
        setCalculatedValues({ amount: watchedValues.amount, quantity });
        setValue("quantity", quantity);
      } else if (inputMode === "quantity" && watchedValues.quantity > 0) {
        const amount = watchedValues.quantity * selectedFuel.unitPrice;
        setCalculatedValues({ amount, quantity: watchedValues.quantity });
        setValue("amount", amount);
      }
    }
  }, [
    watchedValues.amount,
    watchedValues.quantity,
    inputMode,
    selectedFuel,
    setValue,
  ]);

  const validateCard = async (cardNumber: string) => {
    setIsValidatingCard(true);
    try {
      const result = await apiService.validateCard(cardNumber);
      setCardValidation(result);

      if (result.isValid) {
        toast.success("کارت معتبر است");
        setCurrentStep("fuel");
      } else {
        toast.error(result.errorMessage || "کارت نامعتبر است");
      }
    } catch (error) {
      toast.error("خطا در اعتبارسنجی کارت");
    } finally {
      setIsValidatingCard(false);
    }
  };

  const handleCardSubmit = () => {
    const cardNumber = watchedValues.cardNumber;
    if (cardNumber.length >= 16) {
      validateCard(cardNumber);
    }
  };

  const handleFuelSelect = (fuel: FuelType) => {
    setSelectedFuel(fuel);
    setValue("fuelType", fuel.id);
    setCurrentStep("amount");
    toast.success(`${fuel.name} انتخاب شد`);
  };

  const handleAmountSubmit = () => {
    if (calculatedValues.amount > 0 && calculatedValues.quantity > 0) {
      setCurrentStep("confirm");
    }
  };

  const handleTransactionSubmit = () => {
    if (!selectedFuel || !cardValidation?.isValid) return;

    const transactionData: Omit<Transaction, "id" | "status" | "timestamp"> = {
      cardNumber: watchedValues.cardNumber,
      fuelType: selectedFuel.id,
      amount: calculatedValues.amount,
      quantity: calculatedValues.quantity,
      unitPrice: selectedFuel.unitPrice,
      stationCode,
      transactionRef: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      totalAmount: calculatedValues.amount,
      cardId: cardValidation.cardId,
      organizationId: cardValidation.organizationId,
    };

    onSubmit(transactionData);
  };

  const resetForm = () => {
    form.reset();
    setCurrentStep("card");
    setSelectedFuel(null);
    setCardValidation(null);
    setCalculatedValues({ amount: 0, quantity: 0 });
  };

  const goBackStep = () => {
    switch (currentStep) {
      case "fuel":
        setCurrentStep("card");
        setCardValidation(null);
        break;
      case "amount":
        setCurrentStep("fuel");
        setSelectedFuel(null);
        setValue("fuelType", "");
        break;
      case "confirm":
        setCurrentStep("amount");
        break;
    }
  };

  // Quick amount buttons
  const quickAmounts = [50000, 100000, 200000, 500000, 1000000];

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {(["card", "fuel", "amount", "confirm"] as FormStep[]).map(
          (step, index) => (
            <div
              key={step}
              className={`flex items-center ${index < 3 ? "flex-1" : ""}`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  currentStep === step
                    ? "bg-blue-600 text-white"
                    : ["card", "fuel", "amount", "confirm"].indexOf(
                          currentStep,
                        ) > index
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 text-gray-500"
                }`}
              >
                {index + 1}
              </div>
              {index < 3 && (
                <div
                  className={`flex-1 h-1 mx-2 rounded ${
                    ["card", "fuel", "amount", "confirm"].indexOf(currentStep) >
                    index
                      ? "bg-green-600"
                      : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          ),
        )}
      </div>

      {/* Step 1: Card Input */}
      {currentStep === "card" && (
        <div className="space-y-6">
          <div className="text-center">
            <CreditCard className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              شماره کارت سوخت
            </h2>
            <p className="text-gray-600">
              شماره کارت را وارد کنید یا اسکن کنید
            </p>
          </div>

          <div className="space-y-4">
            <TouchInput
              label="Card Number"
              labelFa="شماره کارت"
              type="text"
              value={watchedValues.cardNumber}
              onChange={(value) => setValue("cardNumber", String(value))}
              placeholder="1234567890123456"
              placeholderFa="شماره کارت ۱۶ رقمی"
              maxLength={19}
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <TouchButton
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => toast.info("اسکنر QR Code فعال می‌شود")}
              >
                <QrCode className="w-6 h-6 ml-2" />
                اسکن QR Code
              </TouchButton>

              <TouchButton
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => toast.info("اسکنر بارکد فعال می‌شود")}
              >
                <Scan className="w-6 h-6 ml-2" />
                اسکن بارکد
              </TouchButton>
            </div>

            <TouchButton
              variant="primary"
              size="xl"
              fullWidth
              onClick={handleCardSubmit}
              disabled={watchedValues.cardNumber.length < 16}
              loading={isValidatingCard}
            >
              {isValidatingCard ? "در حال بررسی..." : "تایید کارت"}
            </TouchButton>
          </div>
        </div>
      )}

      {/* Step 2: Fuel Selection */}
      {currentStep === "fuel" && (
        <div className="space-y-6">
          <div className="text-center">
            <Fuel className="w-16 h-16 text-orange-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              انتخاب نوع سوخت
            </h2>
            <p className="text-gray-600">نوع سوخت مورد نظر را انتخاب کنید</p>
          </div>

          {cardValidation && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 space-x-reverse">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-800">کارت معتبر</span>
              </div>
              {cardValidation.holderName && (
                <p className="text-sm text-green-700 mt-1">
                  دارنده کارت: {cardValidation.holderName}
                </p>
              )}
              {cardValidation.balance && (
                <p className="text-sm text-green-700 mt-1">
                  موجودی: {DISPLAY_FORMATS.CURRENCY.fa(cardValidation.balance)}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FUEL_TYPES.map((fuel) => (
              <TouchButton
                key={fuel.id}
                variant={selectedFuel?.id === fuel.id ? "primary" : "secondary"}
                size="xl"
                fullWidth
                onClick={() => handleFuelSelect(fuel)}
                className="h-32 flex-col space-y-2"
              >
                <div className="text-4xl" style={{ color: fuel.color }}>
                  {fuel.icon}
                </div>
                <div className="text-lg font-bold">{fuel.name}</div>
                <div className="text-sm opacity-75">
                  {DISPLAY_FORMATS.CURRENCY.fa(fuel.unitPrice)} / لیتر
                </div>
              </TouchButton>
            ))}
          </div>

          <div className="flex space-x-4 space-x-reverse">
            <TouchButton variant="secondary" size="lg" onClick={goBackStep}>
              بازگشت
            </TouchButton>
          </div>
        </div>
      )}

      {/* Step 3: Amount Input */}
      {currentStep === "amount" && selectedFuel && (
        <div className="space-y-6">
          <div className="text-center">
            <Calculator className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              مقدار سوخت
            </h2>
            <p className="text-gray-600">مبلغ یا مقدار سوخت را وارد کنید</p>
          </div>

          {/* Fuel Info */}
          <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="text-2xl" style={{ color: selectedFuel.color }}>
                {selectedFuel.icon}
              </div>
              <div>
                <div className="font-bold">{selectedFuel.name}</div>
                <div className="text-sm text-gray-600">
                  {DISPLAY_FORMATS.CURRENCY.fa(selectedFuel.unitPrice)} / لیتر
                </div>
              </div>
            </div>
          </div>

          {/* Input Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-lg">
            <TouchButton
              variant={inputMode === "amount" ? "primary" : "secondary"}
              size="md"
              onClick={() => {
                setInputMode("amount");
                setValue("inputMode", "amount");
              }}
            >
              بر اساس مبلغ
            </TouchButton>
            <TouchButton
              variant={inputMode === "quantity" ? "primary" : "secondary"}
              size="md"
              onClick={() => {
                setInputMode("quantity");
                setValue("inputMode", "quantity");
              }}
            >
              بر اساس لیتر
            </TouchButton>
          </div>

          {/* Amount Input */}
          {inputMode === "amount" && (
            <div className="space-y-4">
              <TouchInput
                label="Amount"
                labelFa="مبلغ (ریال)"
                type="number"
                value={watchedValues.amount}
                onChange={(value) => setValue("amount", Number(value))}
                min={VALIDATION_RULES.AMOUNT.min}
                max={VALIDATION_RULES.AMOUNT.max}
                step={VALIDATION_RULES.AMOUNT.step}
                required
              />

              {/* Quick Amount Buttons */}
              <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                {quickAmounts.map((amount) => (
                  <TouchButton
                    key={amount}
                    variant="secondary"
                    size="md"
                    onClick={() => setValue("amount", amount)}
                  >
                    {(amount / 1000).toLocaleString("fa-IR")}K
                  </TouchButton>
                ))}
              </div>

              {/* Calculated Quantity */}
              {calculatedValues.quantity > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-700">
                    مقدار محاسبه شده:{" "}
                    <span className="font-bold">
                      {calculatedValues.quantity.toFixed(2)} لیتر
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Quantity Input */}
          {inputMode === "quantity" && (
            <div className="space-y-4">
              <TouchInput
                label="Quantity"
                labelFa="مقدار (لیتر)"
                type="number"
                value={watchedValues.quantity}
                onChange={(value) => setValue("quantity", Number(value))}
                min={VALIDATION_RULES.QUANTITY.min}
                max={VALIDATION_RULES.QUANTITY.max}
                step={VALIDATION_RULES.QUANTITY.step}
                required
              />

              {/* Calculated Amount */}
              {calculatedValues.amount > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-700">
                    مبلغ محاسبه شده:{" "}
                    <span className="font-bold">
                      {DISPLAY_FORMATS.CURRENCY.fa(calculatedValues.amount)}
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex space-x-4 space-x-reverse">
            <TouchButton variant="secondary" size="lg" onClick={goBackStep}>
              بازگشت
            </TouchButton>
            <TouchButton
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={handleAmountSubmit}
              disabled={calculatedValues.amount <= 0}
            >
              ادامه
            </TouchButton>
          </div>
        </div>
      )}

      {/* Step 4: Confirmation */}
      {currentStep === "confirm" && selectedFuel && (
        <div className="space-y-6">
          <div className="text-center">
            <Zap className="w-16 h-16 text-purple-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              تایید تراکنش
            </h2>
            <p className="text-gray-600">
              اطلاعات تراکنش را بررسی و تایید کنید
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">شماره کارت:</span>
              <span className="font-mono">
                ****{watchedValues.cardNumber.slice(-4)}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">نوع سوخت:</span>
              <div className="flex items-center space-x-2 space-x-reverse">
                <span style={{ color: selectedFuel.color }}>
                  {selectedFuel.icon}
                </span>
                <span className="font-medium">{selectedFuel.name}</span>
              </div>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">مقدار:</span>
              <span className="font-bold">
                {calculatedValues.quantity.toFixed(2)} لیتر
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">قیمت واحد:</span>
              <span>{DISPLAY_FORMATS.CURRENCY.fa(selectedFuel.unitPrice)}</span>
            </div>

            <div className="flex justify-between items-center py-3 border-t border-gray-200">
              <span className="text-lg font-bold text-gray-800">مبلغ کل:</span>
              <span className="text-xl font-bold text-blue-600">
                {DISPLAY_FORMATS.CURRENCY.fa(calculatedValues.amount)}
              </span>
            </div>
          </div>

          <div className="flex space-x-4 space-x-reverse">
            <TouchButton variant="secondary" size="lg" onClick={goBackStep}>
              بازگشت
            </TouchButton>
            <TouchButton variant="danger" size="lg" onClick={resetForm}>
              لغو
            </TouchButton>
            <TouchButton
              variant="success"
              size="xl"
              className="flex-1"
              onClick={handleTransactionSubmit}
            >
              <Zap className="w-6 h-6 ml-2" />
              انجام تراکنش
            </TouchButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedTransactionForm;
