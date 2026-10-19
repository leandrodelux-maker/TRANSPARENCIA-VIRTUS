import React from "react";
import { ChevronLeft, ChevronRight, Printer, Share2, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import ExportarEscalasPDF from "../ExportarEscalasPDF";
import { exportarEscalasCSV } from "@/lib/escalas";

const MODOS = [
  { v: "dia", l: "Dia" },
  { v: "semana", l: "Semana" },
  { v: "mes", l: "Mês" },
  { v: "lista", l: "Lista" },
];

const btn = "h-10 min-w-[44px] px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50 inline-flex items-center justify-center gap-1.5 focus-visible:ring-2 focus-visible:ring-institucional";

export default function EscalaToolbar({ modo, titulo, data, escalas, onModo, onMover, onData, onHoje }) {
  const { toast } = useToast();
  const compartilhar = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link copiado", description: "O endereço desta consulta, com os filtros aplicados, foi copiado." });
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Modo de visualização" className="inline-flex p-1 bg-gray-100 rounded-lg">
          {MODOS.map((m) => (
            <button key={m.v} role="tab" aria-selected={modo === m.v} onClick={() => onModo(m.v)}
              className={`px-4 h-9 rounded-md text-sm font-medium transition-colors ${modo === m.v ? "bg-white text-institucional shadow-sm" : "text-gray-600 hover:text-gray-900"}`}>
              {m.l}
            </button>
          ))}
        </div>
        {modo !== "lista" && (
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button className={btn} onClick={compartilhar}><Share2 className="w-4 h-4" /><span className="hidden sm:inline">Compartilhar</span></button>
            <button className={btn} onClick={() => window.print()}><Printer className="w-4 h-4" /><span className="hidden sm:inline">Imprimir</span></button>
            <button className={btn} onClick={() => exportarEscalasCSV(escalas, `escalas-${data}`)} disabled={!escalas.length}><FileSpreadsheet className="w-4 h-4" />CSV</button>
            <ExportarEscalasPDF escalas={escalas} />
          </div>
        )}
      </div>
      {modo !== "lista" && (
        <div className="flex flex-wrap items-center gap-2">
          <button className={btn} onClick={() => onMover(-1)} aria-label="Período anterior"><ChevronLeft className="w-4 h-4" /></button>
          <button className={btn} onClick={onHoje}>Hoje</button>
          <button className={btn} onClick={() => onMover(1)} aria-label="Próximo período"><ChevronRight className="w-4 h-4" /></button>
          <label htmlFor="data-escala" className="sr-only">Selecionar data</label>
          <input id="data-escala" type="date" value={data} onChange={(e) => e.target.value && onData(e.target.value)} className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 capitalize ml-1" aria-live="polite">{titulo}</h3>
        </div>
      )}
    </div>
  );
}