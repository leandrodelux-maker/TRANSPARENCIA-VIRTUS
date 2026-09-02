import React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw, X, Search } from "lucide-react";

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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 transition-shadow hover:shadow-md duration-200">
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

export function EmptyState({ icon: Icon, title, subtitle, onClear, clearLabel = "Limpar filtros" }) {
  return (
    <div className="text-center py-16 animate-in fade-in duration-500">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-full mb-4">
        <Icon className="w-8 h-8 text-gray-300" aria-hidden="true" />
      </div>
      <p className="text-gray-500 font-medium">{title}</p>
      {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
      {onClear && (
        <button
          onClick={onClear}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          {clearLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({ title = "Não foi possível carregar os dados", subtitle = "Tente novamente em alguns instantes.", onRetry }) {
  return (
    <div className="text-center py-16 animate-in fade-in duration-500">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-50 rounded-full mb-4">
        <AlertTriangle className="w-8 h-8 text-orange-400" aria-hidden="true" />
      </div>
      <p className="text-gray-600 font-medium">{title}</p>
      <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Tentar novamente
        </button>
      )}
    </div>
  );
}

export function FilterFeedback({ count, onClear, label = "filtros ativos" }) {
  if (!count) return null;
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-100 rounded-lg text-sm text-green-700 animate-in fade-in slide-in-from-top-2 duration-300">
      <span className="font-medium">{count}</span>
      <span className="text-green-600">{count === 1 ? "filtro ativo" : "filtros ativos"}</span>
      <button
        onClick={onClear}
        className="inline-flex items-center gap-1 text-green-700 hover:text-green-800 hover:bg-green-100 px-1.5 py-0.5 rounded transition-colors"
        aria-label="Limpar filtros"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="text-xs font-medium">Limpar</span>
      </button>
    </div>
  );
}

export function SearchFeedback({ term, onClear }) {
  if (!term || !term.trim()) return null;
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-500 animate-in fade-in slide-in-from-top-2 duration-300">
      <Search className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
      <span>Buscando por: <span className="font-medium text-gray-700">"{term}"</span></span>
      {onClear && (
        <button
          onClick={onClear}
          className="inline-flex items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 px-1 py-0.5 rounded transition-colors"
          aria-label="Limpar busca"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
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