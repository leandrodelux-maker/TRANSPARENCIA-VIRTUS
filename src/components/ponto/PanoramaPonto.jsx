import React from "react";
import { Briefcase, PieChart } from "lucide-react";
import { COR_PONTO, FAIXAS, faixaDe, horas } from "./comum";

// Panorama do mês: quantos servidores em cada faixa de horas e a equipe por cargo. Os dois servem de filtro.
export default function PanoramaPonto({ servidores, faixa, onFaixa, cargo, onCargo }) {
  const total = servidores.length || 1;
  const porFaixa = FAIXAS.map((f) => ({ ...f, n: servidores.filter((s) => faixaDe(s).id === f.id).length }));
  const cargos = Object.values(servidores.reduce((acc, s) => {
    const k = s.position || "Sem cargo";
    acc[k] = acc[k] || { cargo: k, n: 0, h: 0 };
    acc[k].n++; acc[k].h += Number(s.worked_hours) || 0;
    return acc;
  }, {})).sort((a, b) => b.n - a.n || a.cargo.localeCompare(b.cargo));
  const maior = cargos[0]?.n || 1;

  return (
    <div className="grid lg:grid-cols-[1.1fr_1fr] gap-5">
      <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 md:p-6">
        <header className="flex items-center justify-between gap-3">
          <h2 className="font-bold text-gray-900 flex items-center gap-2"><PieChart className="w-4 h-4" style={{ color: COR_PONTO }} />Horas registradas × previstas</h2>
          {faixa && <button type="button" onClick={() => onFaixa("")} className="text-xs font-semibold hover:underline" style={{ color: COR_PONTO }}>Limpar filtro</button>}
        </header>
        <p className="text-sm text-gray-500 mt-1">Quantos servidores registraram cada parte da jornada prevista no mês. Toque numa faixa para ver quem está nela.</p>
        <div className="flex h-4 rounded-full overflow-hidden mt-5 bg-gray-100" role="img" aria-label={porFaixa.map((f) => `${f.rotulo}: ${f.n}`).join("; ")}>
          {porFaixa.filter((f) => f.n).map((f) => (
            <span key={f.id} className="h-full transition-all" style={{ width: `${(f.n / total) * 100}%`, backgroundColor: f.cor, opacity: !faixa || faixa === f.id ? 1 : 0.25 }} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2.5 mt-5">
          {porFaixa.map((f) => {
            const ativo = faixa === f.id;
            return (
              <button key={f.id} type="button" onClick={() => onFaixa(ativo ? "" : f.id)} aria-pressed={ativo}
                className={`text-left rounded-2xl border p-3.5 transition ${ativo ? "border-transparent ring-2" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"}`}
                style={ativo ? { backgroundColor: `${f.cor}14`, "--tw-ring-color": f.cor } : undefined}>
                <span className="flex items-center gap-2 text-xs font-semibold text-gray-600"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: f.cor }} />{f.curto}</span>
                <span className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-2xl font-bold text-gray-900 tabular-nums">{f.n}</span>
                  <span className="text-xs text-gray-500">{f.n === 1 ? "servidor" : "servidores"} · {Math.round((f.n / total) * 100)}%</span>
                </span>
                <span className="block text-[11px] text-gray-500 mt-0.5">{f.rotulo}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 md:p-6 flex flex-col min-h-0">
        <header className="flex items-center justify-between gap-3">
          <h2 className="font-bold text-gray-900 flex items-center gap-2"><Briefcase className="w-4 h-4" style={{ color: COR_PONTO }} />Equipe por cargo</h2>
          {cargo && <button type="button" onClick={() => onCargo("")} className="text-xs font-semibold hover:underline" style={{ color: COR_PONTO }}>Todos os cargos</button>}
        </header>
        <p className="text-sm text-gray-500 mt-1">{cargos.length} cargos. Toque num cargo para filtrar a lista.</p>
        <ul className="mt-4 space-y-1 overflow-y-auto max-h-72 pr-1 -mr-1">
          {cargos.map((c) => {
            const ativo = cargo === c.cargo;
            return (
              <li key={c.cargo}>
                <button type="button" onClick={() => onCargo(ativo ? "" : c.cargo)} aria-pressed={ativo}
                  className={`w-full text-left rounded-xl px-3 py-2 transition ${ativo ? "bg-teal-50" : "hover:bg-gray-50"}`}>
                  <span className="flex items-center justify-between gap-3 text-sm">
                    <span className={`truncate ${ativo ? "font-bold text-teal-800" : "font-medium text-gray-800"}`}>{c.cargo}</span>
                    <span className="text-xs text-gray-500 shrink-0 tabular-nums"><strong className="text-gray-900">{c.n}</strong> · {horas(c.h)}</span>
                  </span>
                  <span className="block h-1.5 rounded-full bg-gray-100 mt-1.5 overflow-hidden">
                    <span className="block h-full rounded-full" style={{ width: `${(c.n / maior) * 100}%`, backgroundColor: COR_PONTO, opacity: !cargo || ativo ? 1 : 0.3 }} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
