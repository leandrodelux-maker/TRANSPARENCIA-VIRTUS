import React from "react";
import { format } from "date-fns";
import { STATUS_FARMACIA } from "@/lib/farmaciaApi";

export default function MedicamentoLinha({ m }) {
  const st = STATUS_FARMACIA[m.status] || STATUS_FARMACIA.indisponivel;
  return (
    <tr className="border-b">
      <td>
        <p className="font-medium text-gray-900">{m.nome}</p>
        {m.principio_ativo && <p className="text-xs text-gray-500">{m.principio_ativo}</p>}
      </td>
      <td>{m.apresentacao || "—"}</td>
      <td>{m.concentracao || "—"}</td>
      <td>{m.categoria || "—"}</td>
      <td>
        <span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-medium whitespace-nowrap ${st.cls}`}>{st.label}</span>
      </td>
      <td className="whitespace-nowrap">{m.atualizado_em ? format(new Date(m.atualizado_em), "dd/MM/yyyy HH:mm") : "—"}</td>
    </tr>
  );
}