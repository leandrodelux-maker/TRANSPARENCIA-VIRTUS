import React, { useState } from "react";
import { Clock, MapPin, ChevronDown } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { TURNOS, CATEGORIA_CORES, viraDia } from "@/lib/escalas";

export default function EscalaCard({ escala: e, compacto = false, mostrarUnidade = true }) {
  const [aberto, setAberto] = useState(false);
  const atualizado = e.updated_date || e.created_date;
  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        className="w-full text-left p-3 min-h-[44px] rounded-xl focus-visible:ring-2 focus-visible:ring-institucional"
      >
        <div className="flex items-start justify-between gap-2">
          <p className={`font-semibold text-gray-900 leading-snug ${compacto ? "text-xs" : "text-sm"}`}>{e.funcionario_nome}</p>
          <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${aberto ? "rotate-180" : ""}`} />
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
          <span className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${CATEGORIA_CORES[e.categoria_key] || "bg-gray-50 text-gray-700 border-gray-200"}`}>{e.funcao}</span>
          <span className="flex items-center gap-1 text-xs text-gray-600">
            <Clock className="w-3 h-3" aria-hidden="true" />
            {e.hora_entrada}–{e.hora_saida}
            {viraDia(e) && <span className="text-institucional font-medium">(+1 dia)</span>}
          </span>
        </div>
        {mostrarUnidade && !compacto && (
          <p className="flex items-center gap-1 text-xs text-gray-500 mt-1"><MapPin className="w-3 h-3" aria-hidden="true" />{e.unidade_nome}</p>
        )}
      </button>
      {aberto && (
        <dl className="px-3 pb-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs border-t border-gray-100 pt-2">
          <dt className="text-gray-500">Unidade</dt><dd className="text-gray-800">{e.unidade_nome}</dd>
          <dt className="text-gray-500">Turno</dt><dd className="text-gray-800">{TURNOS[e.turno] || "—"}</dd>
          {e.registro_profissional && (<><dt className="text-gray-500">Registro</dt><dd className="text-gray-800">{e.registro_profissional}</dd></>)}
          {e.especialidade && (<><dt className="text-gray-500">Especialidade</dt><dd className="text-gray-800">{e.especialidade}</dd></>)}
          <dt className="text-gray-500">Situação</dt><dd className="text-gray-800">Escala prevista</dd>
          {atualizado && (<><dt className="text-gray-500">Atualizado em</dt><dd className="text-gray-800">{format(new Date(atualizado), "dd/MM/yyyy HH:mm", { locale: ptBR })}</dd></>)}
        </dl>
      )}
    </div>
  );
}