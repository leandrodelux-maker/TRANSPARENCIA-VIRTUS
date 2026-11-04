import React from "react";

const CORES = { green: "#0E8A6A", blue: "#1C93CF", orange: "#EA580C", red: "#D9534F", purple: "#6D4BC3", teal: "#0891B2" };

// Indicador das páginas do painel: faixa colorida no topo, ícone em pastilha e valor em destaque.
export default function StatCard({ icon: Icon, title, value, subtitle, color = "green" }) {
  const cor = CORES[color] || color;
  return (
    <div className="relative bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition overflow-hidden">
      <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: cor }} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-500 truncate">{title}</p>
          <p className="text-2xl font-bold text-gray-900 tabular-nums mt-1 leading-none">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1.5 truncate">{subtitle}</p>}
        </div>
        {Icon && <span className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0" style={{ backgroundColor: `${cor}14`, color: cor }}><Icon className="h-5 w-5" /></span>}
      </div>
    </div>
  );
}
