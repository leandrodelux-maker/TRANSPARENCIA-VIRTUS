import React from "react";
import { UserRound } from "lucide-react";
import { SEGMENTOS } from "@/lib/documentos";

export default function ConselhoMembros({ membros }) {
  if (!membros.length) return <div className="admin-card p-8 text-center text-gray-500">Composição do Conselho ainda não cadastrada.</div>;
  const mesa = membros.filter((m) => m.cargo_mesa);
  return (
    <div className="space-y-6">
      {mesa.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {mesa.map((m) => (
            <div key={m.id} className="rounded-2xl bg-institucional text-white p-4">
              <p className="text-xs uppercase tracking-wide text-white/70 font-semibold">{m.cargo_mesa}</p>
              <p className="font-bold mt-1">{m.nome}</p>
              <p className="text-xs text-white/80 mt-0.5">{m.entidade}</p>
            </div>
          ))}
        </div>
      )}
      {Object.entries(SEGMENTOS).map(([k, s]) => {
        const lista = membros.filter((m) => m.segmento === k);
        if (!lista.length) return null;
        return (
          <div key={k}>
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full border text-xs ${s.cor}`}>{s.label}</span>
              <span className="text-xs text-gray-400 font-normal">{lista.length} membro(s)</span>
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {lista.map((m) => (
                <div key={m.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
                  {m.foto_url ? <img src={m.foto_url} alt="" className="w-11 h-11 rounded-full object-cover" /> :
                    <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center"><UserRound className="w-5 h-5 text-gray-400" /></div>}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{m.nome}</p>
                    <p className="text-xs text-gray-500 truncate">{m.entidade || "—"}</p>
                    <p className="text-[11px] font-medium text-institucional capitalize">{m.tipo}{m.mandato && ` · ${m.mandato}`}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}