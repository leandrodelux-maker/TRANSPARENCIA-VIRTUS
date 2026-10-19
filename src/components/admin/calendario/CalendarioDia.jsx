import React from "react";
import { Stethoscope, Car, ShieldCheck } from "lucide-react";

const Chip = ({ icon: Icon, n, cls }) =>
  n > 0 ? (
    <span className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium ${cls}`}>
      <Icon className="w-3 h-3" /> {n}
    </span>
  ) : null;

export default function CalendarioDia({ dia, eventos, foraDoMes, hoje, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`min-h-[110px] border-b border-r border-gray-100 p-2 text-left align-top flex flex-col gap-1.5 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${foraDoMes ? "bg-gray-50/60 text-gray-400" : ""}`}
    >
      <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full ${hoje ? "bg-institucional text-white" : ""}`}>
        {dia.getDate()}
      </span>
      <div className="flex flex-col gap-1">
        <Chip icon={Stethoscope} n={eventos?.saude.length} cls="bg-teal-50 text-teal-700" />
        <Chip icon={ShieldCheck} n={eventos?.apoio.length} cls="bg-violet-50 text-violet-700" />
        <Chip icon={Car} n={eventos?.viagens.length} cls="bg-amber-50 text-amber-700" />
      </div>
    </button>
  );
}