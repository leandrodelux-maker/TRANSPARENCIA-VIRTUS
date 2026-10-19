import React from "react";
import { format } from "date-fns";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

const ST = {
  disponivel: { l: "Disponível", I: CheckCircle2, c: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  baixo: { l: "Estoque baixo", I: AlertTriangle, c: "bg-amber-50 text-amber-700 border-amber-200" },
  indisponivel: { l: "Indisponível", I: XCircle, c: "bg-rose-50 text-rose-700 border-rose-200" },
};

export default function MedicamentoLinha({ m }) {
  const s = ST[m.status] || ST.indisponivel;
  const d = m.atualizado_em ? new Date(m.atualizado_em) : null;
  return (
    <tr className="border-b">
      <td>
        <p className="font-semibold text-gray-900">{m.nome}</p>
        {m.principio_ativo && <p className="text-xs text-gray-500">{m.principio_ativo}</p>}
      </td>
      <td>{m.forma_farmaceutica || m.apresentacao || "—"}</td>
      <td>{m.concentracao || "—"}</td>
      <td className="text-gray-500">{m.unidade_medida || "—"}</td>
      <td>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ${s.c}`}><s.I className="w-3.5 h-3.5" />{s.l}</span>
      </td>
      <td className="text-right text-xs text-gray-500 whitespace-nowrap">
        {d ? <>{format(d, "dd/MM/yyyy")} às<br />{format(d, "HH:mm")}</> : "—"}
      </td>
    </tr>
  );
}