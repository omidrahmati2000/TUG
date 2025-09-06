// Touch-Optimized Button Component for POS Terminal

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { clsx } from "clsx";
import { TouchButtonProps } from "../../types";

const TouchButton: React.FC<TouchButtonProps> = ({
  variant = "primary",
  size = "lg",
  disabled = false,
  loading = false,
  fullWidth = false,
  children,
  onClick,
  className = "",
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const baseClasses = clsx(
    // Base styles
    "inline-flex items-center justify-center font-bold rounded-xl transition-all duration-200",
    "focus:outline-none focus:ring-4 select-none",
    "transform active:scale-95",
    // Touch optimization
    "touch-manipulation",
    // Full width
    fullWidth && "w-full",
    // Size variants
    {
      "px-4 py-3 text-sm": size === "sm",
      "px-6 py-4 text-base": size === "md",
      "px-8 py-6 text-lg": size === "lg",
      "px-12 py-8 text-xl": size === "xl",
    },
    // Color variants
    {
      // Primary (Blue)
      "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-200 shadow-lg hover:shadow-xl":
        variant === "primary" && !disabled && !loading,

      // Secondary (Gray)
      "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-100 shadow-md hover:shadow-lg":
        variant === "secondary" && !disabled && !loading,

      // Success (Green)
      "bg-green-600 text-white hover:bg-green-700 focus:ring-green-200 shadow-lg hover:shadow-xl":
        variant === "success" && !disabled && !loading,

      // Warning (Orange)
      "bg-orange-500 text-white hover:bg-orange-600 focus:ring-orange-200 shadow-lg hover:shadow-xl":
        variant === "warning" && !disabled && !loading,

      // Danger (Red)
      "bg-red-600 text-white hover:bg-red-700 focus:ring-red-200 shadow-lg hover:shadow-xl":
        variant === "danger" && !disabled && !loading,
    },
    // Disabled state
    (disabled || loading) && "opacity-60 cursor-not-allowed shadow-none",
    // Pressed effect
    isPressed && "bg-opacity-80 shadow-inner",
    // Custom classes
    className,
  );

  const handleMouseDown = () => {
    if (!disabled && !loading) {
      setIsPressed(true);
    }
  };

  const handleMouseUp = () => {
    setIsPressed(false);
  };

  const handleMouseLeave = () => {
    setIsPressed(false);
  };

  const handleClick = () => {
    if (!disabled && !loading && onClick) {
      // Add haptic feedback if available
      if ("vibrate" in navigator) {
        navigator.vibrate(50);
      }
      onClick();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleClick();
    }
  };

  return (
    <button
      type="button"
      className={baseClasses}
      disabled={disabled || loading}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || loading}
    >
      {loading && (
        <Loader2
          className={clsx(
            "animate-spin ml-2",
            size === "sm" && "w-4 h-4",
            size === "md" && "w-5 h-5",
            size === "lg" && "w-6 h-6",
            size === "xl" && "w-8 h-8",
          )}
        />
      )}
      <span className={loading ? "opacity-75" : ""}>{children}</span>
    </button>
  );
};

export default TouchButton;
