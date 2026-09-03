import React from "react";
import { cn } from "@/lib/utils";

const styles = {
  success: "bg-green-100 text-green-700 border-green-200",
  warning: "bg-orange-100 text-orange-700 border-orange-200",
  danger: "bg-red-100 text-red-700 border-red-200",
  info: "bg-blue-100 text-blue-700 border-blue-200",
  neutral: "bg-gray-100 text-gray-600 border-gray-200",
  purple: "bg-purple-100 text-purple-700 border-purple-200",
};

export default function StatusBadge({ status = "neutral", children, className, icon: Icon }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap",
      styles[status] || styles.neutral,
      className
    )}>
      {Icon && <Icon className="w-3 h-3" />}
      {children}
    </span>
  );
}