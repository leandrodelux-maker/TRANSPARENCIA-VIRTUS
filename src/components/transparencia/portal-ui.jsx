import React from "react";
import { cn } from "@/lib/utils";

const COLOR_MAP = {
  green: "text-green-600 bg-green-50",
  blue: "text-blue-600 bg-blue-50",
  orange: "text-orange-600 bg-orange-50",
  red: "text-red-600 bg-red-50",
  purple: "text-purple-600 bg-purple-50",
  teal: "text-teal-600 bg-teal-50",
};

export function StatCard({ icon: Icon, label, value, color = "green", subtitle }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
      <div className={cn("p-3 rounded-xl", COLOR_MAP[color])}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
      </div>
    </div>
  );
}

export function SectionHeader({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="p-2.5 bg-green-50 rounded-xl">
            <Icon className="w-6 h-6 text-green-600" />
          </div>
        )}
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="text-center py-16">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-full mb-4">
        <Icon className="w-8 h-8 text-gray-300" />
      </div>
      <p className="text-gray-500 font-medium">{title}</p>
      {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

export function FilterChip({ active, onClick, children, "aria-label": ariaLabel }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={cn(
        "px-4 py-1.5 rounded-full text-sm font-medium transition-all border whitespace-nowrap",
        active
          ? "bg-green-600 text-white border-green-600 shadow-sm"
          : "bg-white text-gray-600 border-gray-200 hover:border-green-300 hover:bg-green-50"
      )}
    >
      {children}
    </button>
  );
}

export function TableCard({ title, children, action }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {title && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-gray-900">{title}</h3>
          {action}
        </div>
      )}
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}