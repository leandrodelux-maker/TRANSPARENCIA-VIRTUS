import React from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, addDays, isSameMonth, isToday } from "date-fns";
import { ptBR } from "date-fns/locale";

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function VisaoMes({ referencia, escalas, onSelecionarDia }) {
  const inicio = startOfWeek(startOfMonth(referencia));
  const fim = endOfMonth(referencia);
  const dias = [];
  for (let d = inicio; d <= fim || dias.length % 7 !== 0; d = addDays(d, 1)) dias.push(d);
  const contagem = escalas.reduce((acc, e) => ({ ...acc, [e.data]: (acc[e.data] || 0) + 1 }), {});

  return (
    <div role="grid" aria-label={`Calendário de ${format(referencia, "MMMM 'de' yyyy", { locale: ptBR })}`}>
      <div role="row" className="grid grid-cols-7 gap-1 mb-1">
        {SEMANA.map((s) => <div key={s} role="columnheader" className="text-center text-xs font-semibold text-gray-500 py-1">{s}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {dias.map((d) => {
          const ds = format(d, "yyyy-MM-dd");
          const n = contagem[ds] || 0;
          const doMes = isSameMonth(d, referencia);
          return (
            <button
              key={ds}
              type="button"
              role="gridcell"
              onClick={() => onSelecionarDia(ds)}
              aria-label={`${format(d, "dd 'de' MMMM", { locale: ptBR })}: ${n ? `${n} escala(s)` : "sem escalas"}`}
              className={`min-h-[56px] sm:min-h-[76px] rounded-lg border p-1.5 text-left flex flex-col justify-between focus-visible:ring-2 focus-visible:ring-institucional transition-colors
                ${doMes ? "bg-white border-gray-200 hover:border-institucional" : "bg-gray-50 border-gray-100 text-gray-400"}
                ${isToday(d) ? "ring-1 ring-institucional" : ""}`}
            >
              <span className={`text-sm font-medium ${isToday(d) ? "text-institucional" : ""}`}>{format(d, "d")}</span>
              {n > 0 && (
                <span className="self-start text-[10px] sm:text-xs font-medium px-1.5 py-0.5 rounded bg-institucional-soft text-institucional">
                  {n}<span className="hidden sm:inline"> escala(s)</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}