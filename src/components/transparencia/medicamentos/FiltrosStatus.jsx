import React from "react";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

const F = [
  { v: "todos", l: "Todos", k: "total", on: "bg-emerald-700 text-white border-emerald-700", off: "bg-white text-gray-700 border-gray-200" },
  { v: "disponivel", l: "Disponível", k: "disponivel", I: CheckCircle2, on: "bg-emerald-600 text-white border-emerald-600", off: "bg-white text-emerald-700 border-emerald-200" },
  { v: "baixo", l: "Estoque baixo", k: "baixo", I: AlertTriangle, on: "bg-amber-500 text-white border-amber-500", off: "bg-white text-amber-700 border-amber-200" },
  { v: "indisponivel", l: "Zerado", k: "indisponivel", I: XCircle, on: "bg-rose-600 text-white border-rose-600", off: "bg-white text-rose-700 border-rose-200" },
];

export default function FiltrosStatus({ status, setStatus, resumo }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação">
      {F.map(({ v, l, k, I, on, off }) => (
        <button key={v} aria-pressed={status === v} onClick={() => setStatus(v)}
          className={`min-h-[44px] inline-flex items-center gap-2 px-4 rounded-full border text-sm font-semibold transition-colors focus-visible:ring-2 ${status === v ? on : off}`}>
          {I && <I className="w-4 h-4" />}{l}
          <span className={`text-xs px-2 py-0.5 rounded-full ${status === v ? "bg-white/20" : "bg-gray-100"}`}>{resumo?.[k] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}