import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const AnalyticsCard = ({
  title,
  value,
  icon,
  trend = "neutral",
  trendValue,
  color = "blue",
  variant = "default",
  formatValue = true,
  prefix = "",
  suffix = "",
  onClick,
  description,
}) => {
  // Extended color configurations
  const colorConfig = {
    blue: {
      bg: "bg-blue-50",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      border: "border-blue-200",
      solidBg: "bg-blue-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    green: {
      bg: "bg-green-50",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      border: "border-green-200",
      solidBg: "bg-green-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    purple: {
      bg: "bg-purple-50",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      border: "border-purple-200",
      solidBg: "bg-purple-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    orange: {
      bg: "bg-orange-50",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
      border: "border-orange-200",
      solidBg: "bg-orange-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    red: {
      bg: "bg-red-50",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      border: "border-red-200",
      solidBg: "bg-red-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    yellow: {
      bg: "bg-yellow-50",
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
      border: "border-yellow-200",
      solidBg: "bg-yellow-500",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    indigo: {
      bg: "bg-indigo-50",
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      border: "border-indigo-200",
      solidBg: "bg-indigo-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    pink: {
      bg: "bg-pink-50",
      iconBg: "bg-pink-100",
      iconColor: "text-pink-600",
      border: "border-pink-200",
      solidBg: "bg-pink-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
    teal: {
      bg: "bg-teal-50",
      iconBg: "bg-teal-100",
      iconColor: "text-teal-600",
      border: "border-teal-200",
      solidBg: "bg-teal-600",
      solidText: "text-white",
      trendPositive: "text-green-600",
      trendNegative: "text-red-600",
    },
  };

  const config = colorConfig[color] || colorConfig.blue;

  // Determine trend icon
  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  // Format number value
  const formatNumber = (num) => {
    if (!formatValue || typeof num === "string") {
      return num.toString();
    }
    return new Intl.NumberFormat("en-IN").format(num);
  };

  // Get variant classes
  const getVariantClasses = () => {
    switch (variant) {
      case "solid":
        return `${config.solidBg} ${config.solidText}`;
      case "outline":
        return `bg-white border-2 ${config.border}`;
      default:
        return config.bg;
    }
  };

  // Get text color for solid variant
  const getTextColor = () => {
    if (variant === "solid") {
      return {
        title: "text-blue-100",
        value: "text-white",
        description: "text-blue-200",
      };
    }
    return {
      title: "text-gray-600",
      value: "text-gray-900",
      description: "text-gray-500",
    };
  };

  // Get icon background for solid variant
  const getIconBg = () => {
    if (variant === "solid") {
      return "bg-white/20";
    }
    return config.iconBg;
  };

  // Get icon color for solid variant
  const getIconColor = () => {
    if (variant === "solid") {
      return "text-white";
    }
    return config.iconColor;
  };

  const textColors = getTextColor();

  return (
    <div
      className={`card hover:shadow-xl transition-all duration-300 ${getVariantClasses()} ${
        onClick ? "cursor-pointer hover:scale-[1.02] hover:-translate-y-1" : ""
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        {/* Left Content */}
        <div className="flex-1">
          {/* Title */}
          <p className={`text-sm font-medium ${textColors.title} mb-2`}>
            {title}
          </p>

          {/* Value */}
          <p className={`text-3xl font-bold ${textColors.value} mb-2`}>
            {prefix}
            {formatNumber(value)}
            {suffix}
          </p>

          {/* Description */}
          {description && (
            <p className={`text-sm ${textColors.description} mb-3`}>
              {description}
            </p>
          )}

          {/* Trend Indicator */}
          {trendValue && (
            <div
              className={`flex items-center gap-1 text-sm font-medium ${
                trend === "up"
                  ? config.trendPositive
                  : trend === "down"
                    ? config.trendNegative
                    : variant === "solid"
                      ? "text-blue-200"
                      : "text-gray-600"
              }`}
            >
              <TrendIcon size={16} />
              <span>{trendValue}</span>
            </div>
          )}
        </div>

        {/* Right Icon */}
        <div className={`p-4 rounded-xl ${getIconBg()}`}>
          <div
            className={`${getIconColor()} transition-transform duration-300 ${onClick ? "group-hover:scale-110" : ""}`}
          >
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCard;
