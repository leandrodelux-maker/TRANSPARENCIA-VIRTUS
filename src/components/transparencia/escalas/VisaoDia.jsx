import React from "react";
import { Building2 } from "lucide-react";
import EscalaCard from "./EscalaCard";

export default function VisaoDia({ escalas }) {
  const grupos = escalas.reduce((acc, e) => {
    (acc[e.unidade_nome] = acc[e.unidade_nome] || []).push(e);
    return acc;
  }, {});
  return (
    <div className="space-y-6">
      {Object.keys(grupos).sort().map((unidade) => (
        <section key={unidade} aria-labelledby={`un-${unidade}`}>
          <h3 id={`un-${unidade}`} className="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
            <Building2 className="w-4 h-4 text-institucional" aria-hidden="true" />
            {unidade}
            <span className="text-xs font-normal text-gray-500">· {grupos[unidade].length} profissional(is)</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {grupos[unidade].map((e) => <EscalaCard key={e.id} escala={e} mostrarUnidade={false} />)}
          </div>
        </section>
      ))}
    </div>
  );
}