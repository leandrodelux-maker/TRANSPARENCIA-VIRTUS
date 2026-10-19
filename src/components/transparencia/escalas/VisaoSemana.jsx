import React from "react";
import { format, addDays, isToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import EscalaCard from "./EscalaCard";

export default function VisaoSemana({ inicio, escalas, onSelecionarDia }) {
  const dias = Array.from({ length: 7 }, (_, i) => addDays(inicio, i));
  return (
    <div className="grid grid-cols-1 lg:grid-cols-7 gap-3">
      {dias.map((d) => {
        const ds = format(d, "yyyy-MM-dd");
        const doDia = escalas.filter((e) => e.data === ds);
        const hoje = isToday(d);
        return (
          <section key={ds} className={`rounded-xl border p-2.5 ${hoje ? "border-institucional bg-institucional-soft" : "border-gray-200 bg-gray-50/60"}`}>
            <button
              type="button"
              onClick={() => onSelecionarDia(ds)}
              className="w-full flex lg:flex-col items-baseline lg:items-start justify-between gap-1 mb-2 min-h-[44px] text-left rounded-lg px-1 hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-institucional"
              aria-label={`Ver escalas de ${format(d, "EEEE, dd 'de' MMMM", { locale: ptBR })}`}
            >
              <span className="text-xs uppercase tracking-wide text-gray-500 capitalize">{format(d, "EEEE", { locale: ptBR })}</span>
              <span className={`text-lg font-semibold ${hoje ? "text-institucional" : "text-gray-900"}`}>{format(d, "dd/MM")}</span>
            </button>
            {doDia.length === 0 ? (
              <p className="text-xs text-gray-400 px-1 pb-1">Sem escalas publicadas</p>
            ) : (
              <div className="space-y-2">
                {doDia.map((e) => <EscalaCard key={e.id} escala={e} compacto />)}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}