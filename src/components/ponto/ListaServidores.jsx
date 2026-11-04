import React from "react";
import { CalendarCheck, ChevronRight, Clock } from "lucide-react";
import { Avatar } from "@/components/transparencia/fms/painel/blocos";
import { faixaDe, horas, jornadaDe, nomeProprio, percentual, tomSituacao } from "./comum";

export function SeloSituacao({ situacao }) {
  if (!situacao) return null;
  const t = tomSituacao(situacao);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${t.fundo}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.ponto }} aria-hidden="true" />{situacao}
    </span>
  );
}

// Barra "117h20 de 176h00" com o percentual.
export function BarraHoras({ s, compacta = false }) {
  const p = percentual(s);
  const f = faixaDe(s);
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-gray-600 tabular-nums"><strong className="text-gray-900 text-sm">{horas(s.worked_hours)}</strong> de {horas(s.expected_hours)}</span>
        <span className="font-bold tabular-nums" style={{ color: f.cor === "#94A3B8" ? "#64748B" : f.cor }}>{p == null ? "sem jornada" : `${Math.round(p)}%`}</span>
      </div>
      <div className={`${compacta ? "h-1.5" : "h-2"} rounded-full bg-gray-100 mt-1.5 overflow-hidden`}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, p ?? 0)}%`, backgroundColor: f.cor }} />
      </div>
    </div>
  );
}

export default function ListaServidores({ servidores, visao, onAbrir }) {
  if (visao === "cartoes") {
    return (
      <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {servidores.map((s) => {
          const f = faixaDe(s);
          return (
            <li key={s.public_id}>
              <button type="button" onClick={() => onAbrir(s)}
                className="group w-full h-full text-left bg-white rounded-3xl border border-gray-100 shadow-sm p-5 hover:shadow-lg hover:-translate-y-0.5 transition relative overflow-hidden">
                <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: f.cor }} aria-hidden="true" />
                <div className="flex items-start gap-3">
                  <Avatar nome={nomeProprio(s.name)} cor={f.cor} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-gray-900 leading-snug">{nomeProprio(s.name)}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{s.position}</p>
                  </div>
                </div>
                <div className="mt-4"><BarraHoras s={s} /></div>
                <div className="flex items-center justify-between gap-2 mt-4 pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-500 flex items-center gap-1.5"><CalendarCheck className="w-3.5 h-3.5" />{s.worked_days ?? 0} dias · {jornadaDe(s.schedule_type).curto}</span>
                  <SeloSituacao situacao={s.situation} />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="hidden md:grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_90px_150px_24px] gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-gray-500">
        <span>Servidor</span><span>Horas registradas no mês</span><span className="text-center">Dias</span><span>Situação</span><span />
      </div>
      <ul className="divide-y divide-gray-100">
        {servidores.map((s) => {
          const f = faixaDe(s);
          return (
            <li key={s.public_id}>
              <button type="button" onClick={() => onAbrir(s)}
                className="group w-full text-left grid grid-cols-1 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_90px_150px_24px] gap-3 md:gap-4 items-center px-5 py-4 hover:bg-teal-50/40 focus-visible:bg-teal-50/60 focus:outline-none transition">
                <span className="flex items-center gap-3 min-w-0">
                  <Avatar nome={nomeProprio(s.name)} cor={f.cor} />
                  <span className="min-w-0">
                    <span className="block font-semibold text-gray-900 truncate group-hover:text-teal-800">{nomeProprio(s.name)}</span>
                    <span className="block text-xs text-gray-500 truncate">{s.position} · {jornadaDe(s.schedule_type).curto}{s.unit_name ? ` · ${s.unit_name}` : ""}</span>
                  </span>
                </span>
                <BarraHoras s={s} compacta />
                <span className="hidden md:flex flex-col items-center">
                  <span className="text-lg font-bold text-gray-900 tabular-nums leading-none">{s.worked_days ?? 0}</span>
                  <span className="text-[10px] text-gray-500 mt-0.5">{s.worked_days === 1 ? "dia" : "dias"}</span>
                </span>
                <span className="flex items-center justify-between md:block gap-2">
                  <span className="md:hidden text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{s.worked_days ?? 0} dias trabalhados</span>
                  <SeloSituacao situacao={s.situation} />
                </span>
                <ChevronRight className="hidden md:block w-4 h-4 text-gray-300 group-hover:text-teal-700 group-hover:translate-x-0.5 transition" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
