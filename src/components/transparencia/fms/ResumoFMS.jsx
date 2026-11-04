import React from "react";
import { ArrowRight, TrendingDown, TrendingUp, ShieldCheck } from "lucide-react";
import { brl, somar } from "@/lib/transparenciaFMS";
import { findItem } from "@/lib/transparenciaCatalogo";
import { abrirItem, useRegistrosFMS } from "./comum";

// Medidor do percentual aplicado em saúde (mínimo constitucional de 15% para municípios).
function MedidorASPS({ percentual, exercicio, fonte }) {
  const p = Number(percentual) || 0;
  const max = 30;
  const angulo = Math.min(p, max) / max;
  const cumpre = p >= 15;
  const r = 52, c = Math.PI * r;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 120 68" className="w-28 shrink-0" role="img" aria-label={`${p.toLocaleString("pt-BR")}% aplicado em saúde`}>
        <path d="M8 60 A52 52 0 0 1 112 60" fill="none" stroke="#e5e7eb" strokeWidth="12" strokeLinecap="round" />
        <path d="M8 60 A52 52 0 0 1 112 60" fill="none" stroke={cumpre ? "#10b981" : "#ef4444"} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - angulo)} style={{ transition: "stroke-dashoffset 1s ease" }} />
        {/* Marca dos 15% */}
        <line x1="60" y1="2" x2="60" y2="16" stroke="#111827" strokeWidth="2" />
        <text x="60" y="58" textAnchor="middle" className="fill-gray-900" style={{ font: "700 18px system-ui" }}>{p.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%</text>
      </svg>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-gray-500 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />Aplicação em saúde {exercicio || ""}</p>
        <p className={`text-sm font-bold ${cumpre ? "text-emerald-700" : "text-red-600"}`}>{cumpre ? "Cumpre o mínimo de 15%" : "Abaixo do mínimo de 15%"}</p>
        <p className="text-[11px] text-gray-500 leading-snug">LC 141/2012{fonte ? ` · Fonte: ${fonte}` : ""}</p>
      </div>
    </div>
  );
}

export default function ResumoFMS({ config = {}, exercicio, onNavigate }) {
  const { data: receitas = [], isLoading: l1 } = useRegistrosFMS("receita", exercicio);
  const { data: despesas = [], isLoading: l2 } = useRegistrosFMS("despesa", exercicio);
  const carregando = l1 || l2;
  const arrecadado = somar(receitas, "valor_realizado");
  const empenhado = somar(despesas, "valor_empenhado");
  const pago = somar(despesas, "valor_pago");
  const maior = Math.max(arrecadado, empenhado, pago, 1);
  const semDados = !carregando && !receitas.length && !despesas.length;

  const linhas = [
    { label: "Receitas arrecadadas", valor: arrecadado, icon: TrendingUp, cor: "#10b981", slug: "receitas" },
    { label: "Despesas empenhadas", valor: empenhado, icon: TrendingDown, cor: "#94a3b8", slug: "despesas" },
    { label: "Despesas pagas", valor: pago, icon: TrendingDown, cor: "#D9534F", slug: "despesas" },
  ];

  return (
    <section aria-label={`Resumo financeiro do FMS em ${exercicio}`} className="bg-white text-gray-900 rounded-3xl shadow-2xl p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold">Fundo Municipal de Saúde · {exercicio}</h2>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">acumulado</span>
      </div>
      <div className="mt-4 space-y-4">
        {linhas.map(({ label, valor, icon: Icon, cor, slug }) => (
          <button key={label} type="button" onClick={() => abrirItem(onNavigate, findItem(slug))} className="group block w-full text-left">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: cor }}><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-gray-500">{label}</p>
                <p className="text-xl md:text-2xl font-bold tabular-nums leading-tight">
                  {carregando ? <span className="inline-block h-6 w-40 rounded bg-gray-100 animate-pulse align-middle" aria-label="carregando" /> : brl(valor)}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition" aria-hidden="true" />
            </div>
            <div className="mt-2 h-2 rounded-full bg-gray-100 overflow-hidden">
              <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(valor / maior) * 100}%`, backgroundColor: cor }} />
            </div>
          </button>
        ))}
      </div>
      <div className="mt-5 pt-4 border-t border-gray-100">
        {config.fms_asps_percentual != null && config.fms_asps_percentual !== ""
          ? <MedidorASPS percentual={config.fms_asps_percentual} exercicio={config.fms_asps_exercicio} fonte={config.fms_asps_fonte} />
          : <p className="text-xs text-gray-500">{semDados ? `Os dados de ${exercicio} estão sendo publicados pela Secretaria.` : `Saldo do período (arrecadado − pago): `}{!semDados && <strong className={arrecadado - pago >= 0 ? "text-emerald-600" : "text-red-600"}>{brl(arrecadado - pago)}</strong>}</p>}
      </div>
    </section>
  );
}
