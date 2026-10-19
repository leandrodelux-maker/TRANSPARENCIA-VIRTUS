import React from "react";
import { Box, CheckCircle2, TrendingDown, AlertCircle } from "lucide-react";

const CARDS = [
  { k: "total", l: "Total de medicamentos", I: Box, ic: "bg-blue-50 text-blue-600", tx: "text-gray-900" },
  { k: "disponivel", l: "Disponíveis", I: CheckCircle2, ic: "bg-emerald-50 text-emerald-600", tx: "text-emerald-600" },
  { k: "baixo", l: "Estoque baixo", I: TrendingDown, ic: "bg-amber-50 text-amber-600", tx: "text-amber-600" },
  { k: "indisponivel", l: "Estoque zerado", I: AlertCircle, ic: "bg-rose-50 text-rose-600", tx: "text-rose-600" },
];

export default function ResumoCards({ resumo }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {CARDS.map(({ k, l, I, ic, tx }) => (
        <div key={k} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${ic}`}><I className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-gray-500">{l}</p>
            <p className={`text-2xl font-bold ${tx}`}>{resumo?.[k] ?? "—"}</p>
          </div>
        </div>
      ))}
    </div>
  );
}