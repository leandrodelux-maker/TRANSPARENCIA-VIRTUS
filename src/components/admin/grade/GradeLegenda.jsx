import React from "react";
import { CODIGOS } from "@/lib/codigosEscala";

export default function GradeLegenda() {
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      {Object.entries(CODIGOS).map(([cod, c]) => (
        <div key={cod} className="flex items-center gap-2">
          <span className={`inline-flex w-9 h-7 items-center justify-center rounded-md border text-xs font-bold ${c.classe}`}>{cod}</span>
          <span className="text-gray-700"><strong>{c.label}</strong> · {c.desc}</span>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <span className="inline-block w-9 h-7 rounded-md bg-gray-200 border border-gray-300" />
        <span className="text-gray-700">Fim de semana</span>
      </div>
      <p className="w-full text-xs text-gray-500">Após as 17h, todo atendimento é considerado plantão.</p>
    </div>
  );
}