import React from "react";
import { Car } from "lucide-react";

export const TURNOS = { manha: "Manhã", tarde: "Tarde", manha_tarde: "Manhã e Tarde", noite: "Noite", plantao_12h: "Plantão 12h", plantao_24h: "Plantão 24h" };

const Linha = ({ cls, children }) => (
  <span className={`block truncate rounded px-1.5 py-0.5 text-[11px] font-medium ${cls}`}>{children}</span>
);

export default function CalendarioDia({ dia, eventos, nomes, foraDoMes, hoje, onClick }) {
  const escalas = [...(eventos?.saude || []), ...(eventos?.apoio || [])];
  const viagens = eventos?.viagens.length || 0;
  return (
    <button
      onClick={onClick}
      className={`min-h-[120px] border-b border-r border-gray-100 p-2 text-left flex flex-col gap-1 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${foraDoMes ? "bg-gray-50/60 text-gray-400" : ""}`}
    >
      <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full ${hoje ? "bg-institucional text-white" : ""}`}>
        {dia.getDate()}
      </span>
      {escalas.slice(0, 3).map((e) => (
        <Linha key={e.id} cls={e.tipo === "saude" ? "bg-teal-50 text-teal-800" : "bg-violet-50 text-violet-800"}>
          {TURNOS[e.turno] || e.turno} · {nomes?.unids[e.unidade_id] || "Sem unidade"}
        </Linha>
      ))}
      {escalas.length > 3 && <span className="text-[11px] text-gray-500 px-1">+{escalas.length - 3} escalas</span>}
      {viagens > 0 && (
        <Linha cls="bg-amber-50 text-amber-800"><Car className="inline w-3 h-3 mr-1" />{viagens} viage{viagens > 1 ? "ns" : "m"}</Linha>
      )}
    </button>
  );
}