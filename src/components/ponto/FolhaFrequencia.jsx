import React from "react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export const horas = (h) => {
  if (!h) return "0h00";
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
};

const COR = {
  Regular: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Incompleto: "bg-amber-50 text-amber-700 border-amber-200",
  "Sem registro": "bg-gray-50 text-gray-500 border-gray-200",
};

export default function FolhaFrequencia({ days }) {
  return (
    <div className="overflow-x-auto admin-card mb-0">
      <table className="w-full text-sm">
        <thead><tr><th className="text-left">Data</th><th className="text-left">Dia</th><th>Entrada</th><th>Saída intervalo</th><th>Retorno intervalo</th><th>Saída</th><th>Horas</th><th className="text-left">Situação</th></tr></thead>
        <tbody>
          {days.map((d) => {
            const dt = parseISO(d.date);
            const fds = [0, 6].includes(dt.getDay());
            return (
              <tr key={d.date} className={`border-t ${fds ? "bg-gray-50" : ""}`}>
                <td className="font-medium">{format(dt, "dd/MM/yyyy")}</td>
                <td className="capitalize text-gray-500">{format(dt, "EEEE", { locale: ptBR })}</td>
                <td className="text-center">{d.entry || "—"}</td>
                <td className="text-center">{d.break_start || "—"}</td>
                <td className="text-center">{d.break_end || "—"}</td>
                <td className="text-center">{d.exit || "—"}</td>
                <td className="text-center font-medium">{horas(d.day_hours)}</td>
                <td><span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ${COR[d.situation] || "bg-blue-50 text-blue-700 border-blue-200"}`}>{d.situation}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}