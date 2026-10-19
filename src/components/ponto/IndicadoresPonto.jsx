import React from "react";
import { Users, UserCheck, ClipboardCheck, Clock, Building2 } from "lucide-react";

export default function IndicadoresPonto({ ind = {} }) {
  const cards = [
    { label: "Servidores ativos", v: ind.total_active_servers, icon: Users },
    { label: "Com registros", v: ind.servers_with_records, icon: UserCheck },
    { label: "Apurados", v: ind.apurados, icon: ClipboardCheck },
    { label: "Horas trabalhadas", v: ind.total_hours?.toLocaleString("pt-BR", { maximumFractionDigits: 1 }), icon: Clock },
    { label: "Unidades", v: ind.total_units, icon: Building2 },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {cards.map(c => (
        <div key={c.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <c.icon className="w-5 h-5 text-institucional" />
          <div className="text-2xl font-bold text-gray-900 mt-2">{c.v ?? "—"}</div>
          <div className="text-xs text-gray-500">{c.label}</div>
        </div>
      ))}
    </div>
  );
}