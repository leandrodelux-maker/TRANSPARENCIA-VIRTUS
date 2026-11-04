import React, { useState } from "react";
import { format, getDay, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { horas, tomSituacao } from "./comum";

export { horas };

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

// Calendário do mês com a cor da situação de cada dia; toque num dia para ver as batidas.
export function CalendarioFrequencia({ days, selecionado, onSelecionar }) {
  if (!days?.length) return null;
  const inicio = getDay(parseISO(days[0].date));
  const legenda = [...new Set(days.map((d) => d.situation).filter(Boolean))];
  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {SEMANA.map((d, i) => <span key={i} className="text-[10px] font-bold text-gray-400 pb-1">{d}</span>)}
        {Array.from({ length: inicio }, (_, i) => <span key={`v${i}`} />)}
        {days.map((d) => {
          const t = tomSituacao(d.situation);
          const ativo = selecionado === d.date;
          const temHoras = Number(d.day_hours) > 0;
          return (
            <button key={d.date} type="button" onClick={() => onSelecionar(ativo ? null : d.date)} aria-pressed={ativo}
              title={`${format(parseISO(d.date), "dd/MM")} · ${d.situation || ""}${temHoras ? ` · ${horas(d.day_hours)}` : ""}`}
              className={`h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center text-xs font-bold transition ${ativo ? "ring-2 ring-offset-1 ring-gray-900 scale-105" : "hover:scale-105"}`}
              style={{ backgroundColor: `${t.ponto}${temHoras ? "33" : "1A"}`, color: "#111827" }}>
              <span>{parseISO(d.date).getDate()}</span>
              <span className="w-1.5 h-1.5 rounded-full mt-0.5" style={{ backgroundColor: t.ponto }} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {legenda.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4">
          {legenda.map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 text-xs text-gray-600">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tomSituacao(s).ponto }} />{s} <strong className="text-gray-900">{days.filter((d) => d.situation === s).length}</strong>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// Lista dia a dia com as quatro batidas (entrada, saída e retorno do intervalo, saída).
export default function FolhaFrequencia({ days, selecionado }) {
  const [soComRegistro, setSoComRegistro] = useState(false);
  const lista = soComRegistro ? days.filter((d) => d.entry || d.exit || Number(d.day_hours) > 0) : days;
  return (
    <div>
      <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 mb-3 cursor-pointer">
        <input type="checkbox" checked={soComRegistro} onChange={(e) => setSoComRegistro(e.target.checked)} className="rounded border-gray-300" />
        Mostrar só os dias com registro
      </label>
      <ol className="space-y-2">
        {lista.map((d) => {
          const dt = parseISO(d.date);
          const fds = [0, 6].includes(dt.getDay());
          const t = tomSituacao(d.situation);
          const batidas = [["Entrada", d.entry], ["Saída p/ intervalo", d.break_start], ["Volta do intervalo", d.break_end], ["Saída", d.exit]];
          return (
            <li key={d.date} id={`dia-${d.date}`}
              className={`rounded-2xl border p-3 flex flex-wrap sm:flex-nowrap items-center gap-3 transition ${selecionado === d.date ? "border-gray-900 bg-white shadow-md" : fds ? "border-gray-100 bg-gray-50/70" : "border-gray-100 bg-white"}`}>
              <span className="w-12 text-center shrink-0">
                <span className="block text-lg font-bold text-gray-900 leading-none">{format(dt, "dd")}</span>
                <span className="block text-[10px] uppercase font-semibold text-gray-500 mt-0.5">{format(dt, "EEE", { locale: ptBR })}</span>
              </span>
              <span className="grid grid-cols-4 gap-1.5 flex-1 min-w-[220px]">
                {batidas.map(([r, v]) => (
                  <span key={r} className={`rounded-lg px-1.5 py-1 text-center ${v ? "bg-teal-50" : "bg-gray-50"}`} title={r}>
                    <span className="block text-[9px] font-semibold text-gray-500 truncate">{r}</span>
                    <span className={`block text-xs font-bold tabular-nums ${v ? "text-teal-900" : "text-gray-300"}`}>{v || "--:--"}</span>
                  </span>
                ))}
              </span>
              <span className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 shrink-0 ml-auto">
                <span className="text-sm font-bold text-gray-900 tabular-nums">{horas(d.day_hours)}</span>
                <span className={`inline-flex px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${t.fundo}`}>{d.situation || "—"}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
