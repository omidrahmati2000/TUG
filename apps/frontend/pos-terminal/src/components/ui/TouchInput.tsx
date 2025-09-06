// Touch-Optimized Input Component for POS Terminal

import React, { useState, useEffect } from "react";
import { Eye, EyeOff, X, Check } from "lucide-react";
import { clsx } from "clsx";
import { InputFieldProps } from "../../types";

const TouchInput: React.FC<InputFieldProps> = ({
  label,
  labelFa,
  type = "text",
  value,
  onChange,
  placeholder,
  placeholderFa,
  error,
  disabled = false,
  required = false,
  maxLength,
  min,
  max,
  step,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isValid, setIsValid] = useState(false);

  const displayLabel = labelFa || label;
  const displayPlaceholder = placeholderFa || placeholder;

  useEffect(() => {
    // Simple validation
    if (type === "number") {
      const numValue = Number(value);
      const validNumber = !isNaN(numValue);
      const validRange = (!min || numValue >= min) && (!max || numValue <= max);
      setIsValid(validNumber && validRange && String(value).length > 0);
    } else {
      setIsValid(
        String(value).length > 0 && (!required || String(value).trim() !== ""),
      );
    }
  }, [value, type, min, max, required]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue: string | number = e.target.value;

    if (type === "number") {
      // Handle number input
      if (newValue === "") {
        onChange("");
        return;
      }

      const numValue = parseFloat(newValue);
      if (!isNaN(numValue)) {
        if (min !== undefined && numValue < min) {
          newValue = min;
        } else if (max !== undefined && numValue > max) {
          newValue = max;
        } else {
          newValue = numValue;
        }
      } else {
        return; // Invalid number, don't update
      }
    }

    onChange(newValue);

    // Add haptic feedback for mobile
    if ("vibrate" in navigator) {
      navigator.vibrate(10);
    }
  };

  const clearInput = () => {
    onChange("");
    if ("vibrate" in navigator) {
      navigator.vibrate(30);
    }
  };

  const inputType = type === "password" && showPassword ? "text" : type;

  return (
    <div className="space-y-2">
      {/* Label */}
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          {displayLabel}
          {required && <span className="text-red-500 mr-1">*</span>}
        </label>
        {isValid && !error && <Check className="w-4 h-4 text-green-600" />}
      </div>

      {/* Input Container */}
      <div className="relative">
        <input
          type={inputType}
          value={value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={displayPlaceholder}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          min={min}
          max={max}
          step={step}
          className={clsx(
            // Base styles
            "w-full px-4 py-4 text-lg rounded-lg border-2 transition-all duration-200",
            "focus:outline-none touch-manipulation",
            // Normal state
            !error && !isFocused && "border-gray-300 bg-white",
            // Focused state
            !error &&
              isFocused &&
              "border-blue-500 bg-blue-50 ring-4 ring-blue-100",
            // Error state
            error && "border-red-500 bg-red-50",
            // Disabled state
            disabled && "bg-gray-100 text-gray-500 cursor-not-allowed",
            // Valid state
            isValid && !error && !isFocused && "border-green-500 bg-green-50",
            // RTL for Persian text
            "text-right",
            // Number inputs should be LTR
            type === "number" && "text-left font-mono",
          )}
          dir={type === "number" ? "ltr" : "rtl"}
        />

        {/* Right side icons */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
          {/* Clear button */}
          {!disabled && value && String(value).length > 0 && (
            <button
              type="button"
              onClick={clearInput}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Password visibility toggle */}
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="text-red-600 text-sm flex items-center space-x-1 space-x-reverse">
          <span className="w-2 h-2 bg-red-600 rounded-full"></span>
          <span>{error}</span>
        </p>
      )}

      {/* Helper text for number inputs */}
      {type === "number" &&
        (min !== undefined || max !== undefined) &&
        !error && (
          <p className="text-gray-500 text-xs">
            {min !== undefined &&
              max !== undefined &&
              `بین ${min.toLocaleString("fa-IR")} و ${max.toLocaleString("fa-IR")}`}
            {min !== undefined &&
              max === undefined &&
              `حداقل ${min.toLocaleString("fa-IR")}`}
            {min === undefined &&
              max !== undefined &&
              `حداکثر ${max.toLocaleString("fa-IR")}`}
          </p>
        )}

      {/* Character count for text inputs */}
      {type === "text" && maxLength && !error && (
        <p className="text-gray-500 text-xs text-left">
          {String(value).length} / {maxLength}
        </p>
      )}
    </div>
  );
};

export default TouchInput;
