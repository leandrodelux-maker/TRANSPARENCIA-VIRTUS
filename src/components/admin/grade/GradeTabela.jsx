import React from "react";
import GradeCelula from "./GradeCelula";

const SIGLAS = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function GradeTabela({ titulo, profissionais, dias, mapa, canEdit, onEscolher, codigos }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-bold text-institucional uppercase tracking-wide">{titulo} <span className="text-gray-400 font-normal">({profissionais.length})</span></h3>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1 [&_td]:!p-0.5 [&_th]:!p-0.5">
          <thead><tr>
            <th className="text-left px-2 min-w-28 md:min-w-48 sticky left-0 z-10 bg-white text-xs md:text-sm">Profissional</th>
            {dias.map(d => <th key={d.n} className={`text-center text-[10px] md:text-xs w-7 md:w-9 rounded ${d.dow === 0 || d.dow === 6 ? "bg-gray-200" : ""}`}><div>{d.n}</div><div className="font-normal text-gray-400">{SIGLAS[d.dow]}</div></th>)}
          </tr></thead>
          <tbody>
            {profissionais.length === 0 && <tr><td className="p-4 text-sm text-gray-500" colSpan={dias.length + 1}>Nenhum profissional.</td></tr>}
            {profissionais.map(f => (
              <tr key={f.id}>
                <td className="px-2 sticky left-0 z-10 bg-white max-w-28 md:max-w-none"><div className="font-semibold text-xs md:text-sm text-gray-900 truncate md:whitespace-normal" title={f.nome_completo}>{f.nome_completo}</div><div className="hidden md:block text-xs text-gray-500">{f.cargo}{f.registro_profissional ? ` · ${f.registro_profissional}` : ""}</div></td>
                {dias.map(d => {
                  const e = mapa[`${f.id}|${d.chave}`];
                  return <td key={d.n}><GradeCelula escala={e} fimDeSemana={d.dow === 0 || d.dow === 6} canEdit={canEdit} codigos={codigos} onEscolher={cod => onEscolher(f, d.chave, cod, e)} /></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}