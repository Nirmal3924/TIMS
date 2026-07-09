"use client";

import React, { useState } from "react";

const DataChart = ({
  data,
  title,
  description,
  height = "300px",
  maxValue: customMaxValue,
  color = "blue",
  showLabels = true,
  showValues = true,
  variant = "default",
  onClick,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Calculate max value for scaling
  const maxValue = customMaxValue || Math.max(...data.map((d) => d.value), 10);

  // Color configurations
  const colorConfig = {
    blue: {
      base: "bg-blue-500",
      hover: "hover:bg-blue-600",
      gradient: "from-blue-500 to-blue-700",
      outline: "border-blue-500 text-blue-500",
    },
    green: {
      base: "bg-green-500",
      hover: "hover:bg-green-600",
      gradient: "from-green-500 to-green-700",
      outline: "border-green-500 text-green-500",
    },
    purple: {
      base: "bg-purple-500",
      hover: "hover:bg-purple-600",
      gradient: "from-purple-500 to-purple-700",
      outline: "border-purple-500 text-purple-500",
    },
    orange: {
      base: "bg-orange-500",
      hover: "hover:bg-orange-600",
      gradient: "from-orange-500 to-orange-700",
      outline: "border-orange-500 text-orange-500",
    },
    red: {
      base: "bg-red-500",
      hover: "hover:bg-red-600",
      gradient: "from-red-500 to-red-700",
      outline: "border-red-500 text-red-500",
    },
    teal: {
      base: "bg-teal-500",
      hover: "hover:bg-teal-600",
      gradient: "from-teal-500 to-teal-700",
      outline: "border-teal-500 text-teal-500",
    },
  };

  const config = colorConfig[color] || colorConfig.blue;

  // Get bar class based on variant
  const getBarClass = (index) => {
    const customColor = data[index]?.color
      ? colorConfig[data[index].color] || config
      : config;
    switch (variant) {
      case "gradient":
        return `bg-gradient-to-t ${customColor.gradient} ${customColor.hover}`;
      case "outline":
        return `border-2 ${customColor.outline} bg-transparent`;
      default:
        return `${customColor.base} ${customColor.hover}`;
    }
  };

  // Format number
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <div className="card">
      {/* Header */}
      {(title || description) && (
        <div className="mb-6">
          {title && (
            <h3 className="text-xl font-semibold text-gray-900 mb-1">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm text-gray-600">{description}</p>
          )}
        </div>
      )}

      {/* Chart Container */}
      <div className="relative w-full" style={{ height }}>
        {/* Y-axis grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between py-4 pr-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="border-t border-gray-100 flex items-center">
              <span className="text-xs text-gray-400 -mt-2 -ml-2">
                {formatNumber(Math.round((maxValue * (5 - i)) / 5))}
              </span>
            </div>
          ))}
        </div>

        {/* Bars Container */}
        <div className="absolute inset-0 flex items-end justify-around gap-4 px-6 pb-8 pt-4">
          {data.map((dataPoint, index) => {
            // Calculate height percentage
            const heightPercent = (dataPoint.value / maxValue) * 100;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={index}
                className="flex flex-col items-center gap-2 flex-1 max-w-24"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Value Label */}
                {showValues && (
                  <span
                    className={`text-sm font-bold transition-all duration-200 ${
                      isHovered
                        ? "text-gray-900 -translate-y-1"
                        : "text-gray-600"
                    }`}
                  >
                    {formatNumber(dataPoint.value)}
                  </span>
                )}

                {/* Bar */}
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 cursor-pointer relative group
                    ${getBarClass(index)}
                    ${isHovered ? "shadow-lg" : ""}
                  `}
                  style={{
                    height: `${Math.max(heightPercent, 2)}%`,
                    transition: "all 0.3s ease",
                  }}
                  onClick={() => onClick && onClick(dataPoint, index)}
                >
                  {/* Hover Tooltip */}
                  {isHovered && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
                      {dataPoint.label}: {dataPoint.value}
                    </div>
                  )}
                </div>

                {/* X-axis Label */}
                {showLabels && (
                  <span
                    className={`text-xs font-medium text-gray-600 text-center break-words transition-all duration-200 ${
                      isHovered ? "text-gray-900" : ""
                    }`}
                  >
                    {dataPoint.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DataChart;
