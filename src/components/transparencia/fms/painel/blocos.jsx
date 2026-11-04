import React from "react";
import { ArrowRight, Check, MinusCircle, PlusCircle, Wallet } from "lucide-react";
import { brl, dataBR, diasAte } from "@/lib/transparenciaFMS";

// Blocos visuais dos cartões e do painel lateral, no estilo do portal legis-luxe.

const TONS = [
  [/vigente|homolog|adjudic|pago|conclu|realizad|em exerc/i, "bg-emerald-50 text-emerald-700", "bg-emerald-500"],
  [/abert|public|andamento|agend|vencimento|empenhad|liquidad/i, "bg-sky-50 text-sky-700", "bg-sky-500"],
  [/f[eé]rias|13|adiant|suspens|adiad|parcial|a pagar|vence/i, "bg-amber-50 text-amber-800", "bg-amber-500"],
  [/encerr|revog|anul|desert|fracass|rescind|cancel/i, "bg-gray-100 text-gray-600", "bg-gray-400"],
];
export const tomSituacao = (s) => {
  const t = TONS.find(([re]) => re.test(s || ""));
  return { fundo: t?.[1] || "bg-violet-50 text-violet-700", ponto: t?.[2] || "bg-violet-500" };
};

export function SeloSituacao({ situacao, claro = false }) {
  if (!situacao) return null;
  const tom = tomSituacao(situacao);
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 ${claro ? "bg-white/15 text-white" : tom.fundo}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${claro ? "bg-white" : tom.ponto}`} aria-hidden="true" /> {situacao}
    </span>
  );
}

// Ficha de campos: [rótulo, valor, largo?]. Valores vazios somem; textos longos ocupam a linha toda.
export function Resumo({ campos }) {
  const itens = campos.filter(([, v]) => v != null && v !== "" && v !== "—");
  if (!itens.length) return <p className="text-sm text-gray-500">Sem informações adicionais.</p>;
  return (
    <dl className="grid sm:grid-cols-2 rounded-2xl border border-gray-200/80 overflow-hidden bg-white">
      {itens.map(([rotulo, valor, largo]) => {
        const longo = largo || String(valor).length > 70;
        return (
          <div key={rotulo} className={`px-4 py-3 border-b border-gray-100 ${longo ? "sm:col-span-2" : ""}`}>
            <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-500">{rotulo}</dt>
            <dd className={`text-sm text-gray-900 mt-0.5 break-words ${longo ? "leading-relaxed" : "font-semibold"}`}>
              {typeof valor === "string" && /^https?:\/\//.test(valor)
                ? <a href={valor} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 break-all">{valor}</a>
                : valor}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

// Linha do tempo: etapa com data passada aparece concluída; com data futura, agendada.
const passou = (iso) => iso && diasAte(iso) <= 0;
export function Etapas({ etapas, claro = false }) {
  return (
    <ol className="flex items-start">
      {etapas.map((e, i) => {
        const feita = e.feita ?? passou(e.data);
        const agendada = !!e.data && !feita;
        const proxima = etapas[i + 1];
        const proxFeita = proxima && (proxima.feita ?? passou(proxima.data));
        return (
          <li key={e.rotulo} className="relative flex-1 flex flex-col items-center text-center min-w-0">
            {i < etapas.length - 1 && (
              <span className={`absolute top-3.5 left-1/2 w-full h-0.5 ${claro ? (proxFeita ? "bg-white" : "bg-white/25") : proxFeita ? "bg-gray-700" : "bg-gray-200"}`} aria-hidden="true" />
            )}
            <span className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 ${
              claro ? (feita ? "bg-white border-white text-gray-900" : "bg-transparent border-white/40") : feita ? "bg-gray-900 border-gray-900 text-white" : "bg-white border-gray-300"}`}>
              {feita && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            </span>
            <span className={`mt-1.5 text-[11px] font-bold uppercase tracking-wide ${claro ? "text-white/85" : "text-gray-500"}`}>{e.rotulo}</span>
            <span className={`text-xs tabular-nums ${claro ? "text-white" : "text-gray-900"} ${feita ? "font-semibold" : agendada ? "" : "opacity-60"}`}>{e.texto || (e.data ? dataBR(e.data) : "—")}</span>
            {agendada && <span className={`text-[10px] font-semibold ${claro ? "text-white/75" : "text-gray-500"}`}>{diasAte(e.data) === 1 ? "amanhã" : `em ${diasAte(e.data)} dias`}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export const Barra = ({ pct, cor, claro = false, alta = false }) => (
  <span className={`block ${alta ? "h-2.5" : "h-2"} rounded-full overflow-hidden ${claro ? "bg-white/20" : "bg-gray-100"}`}>
    <span className="block h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, Math.max(0, pct || 0))}%`, backgroundColor: claro ? "white" : cor }} />
  </span>
);

export function Anel({ pct, cor, tamanho = 64, espessura = 7, claro = false, children }) {
  const r = (tamanho - espessura) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.min(100, Math.max(0, pct || 0));
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} className="-rotate-90" aria-hidden="true">
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" strokeWidth={espessura} className={claro ? "stroke-white/20" : "stroke-gray-100"} />
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" strokeWidth={espessura} strokeLinecap="round"
          stroke={claro ? "white" : cor} strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} style={{ transition: "stroke-dashoffset .6s ease" }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </span>
  );
}

export const iniciais = (nome) => String(nome || "?").split(/\s+/).filter((p) => p.length > 2 || /^[A-Z]/.test(p)).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";
export function Avatar({ nome, cor, claro = false, grande = false }) {
  return (
    <span className={`${grande ? "w-14 h-14 text-lg rounded-2xl" : "w-10 h-10 text-sm rounded-xl"} flex items-center justify-center font-bold shrink-0 ${claro ? "bg-white/20 text-white" : "text-white"}`}
      style={claro ? undefined : { backgroundColor: cor }} aria-hidden="true">{iniciais(nome)}</span>
  );
}

// Proventos, descontos e líquido com a barra azul (líquido) e vermelha (descontos).
export function Remuneracao({ bruto, descontos, liquido, compacto = false }) {
  const b = Number(bruto) || 0, d = Number(descontos) || 0;
  const l = liquido != null ? Number(liquido) : b - d;
  const pctLiq = b ? Math.max(0, Math.min(100, (l / b) * 100)) : 0;
  const tit = compacto ? "text-[10px]" : "text-xs";
  const val = compacto ? "text-sm" : "text-[15px] leading-tight sm:text-xl md:text-2xl";
  return (
    <div className="min-w-0">
      <div className="grid grid-cols-3 gap-3">
        <div><p className={`${tit} font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1`}><PlusCircle className="w-3 h-3 text-emerald-600" aria-hidden="true" />Proventos</p><p className={`${val} font-bold tabular-nums text-emerald-700`}>{brl(b)}</p></div>
        <div><p className={`${tit} font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1`}><MinusCircle className="w-3 h-3 text-red-600" aria-hidden="true" />Descontos</p><p className={`${val} font-bold tabular-nums text-red-600`}>{brl(d)}</p></div>
        <div><p className={`${tit} font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1`}><Wallet className="w-3 h-3 text-blue-600" aria-hidden="true" />Líquido</p><p className={`${val} font-bold tabular-nums text-blue-700`}>{brl(l)}</p></div>
      </div>
      <div className={`flex ${compacto ? "h-1.5 mt-1.5" : "h-2.5 mt-3"} rounded-full overflow-hidden bg-gray-100`} aria-hidden="true">
        <span className="h-full bg-blue-600" style={{ width: `${pctLiq}%` }} />
        <span className="h-full bg-red-500" style={{ width: `${100 - pctLiq}%` }} />
      </div>
    </div>
  );
}

// Caixa de valor do cabeçalho do painel (fundo translúcido sobre a cor do tema).
export const ValorClaro = ({ rotulo, valor, sub }) => (
  <div className="rounded-2xl bg-white/12 border border-white/15 px-4 py-3 min-w-0" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
    <p className="text-[11px] font-bold uppercase tracking-wider text-white/75">{rotulo}</p>
    <p className="text-base font-bold tabular-nums leading-tight mt-0.5 break-words">{valor}</p>
    {sub && <p className="text-[11px] text-white/75 mt-0.5">{sub}</p>}
  </div>
);

// Lista de registros relacionados (outros empenhos do fornecedor, outras diárias...).
export function ListaRelacionada({ itens, cor, vazio, aoAbrir }) {
  if (!itens.length) return <p className="text-sm text-gray-500 py-6 text-center">{vazio}</p>;
  const max = Math.max(...itens.map((i) => i.valor || 0), 1);
  return (
    <ul className="space-y-2">
      {itens.map((i) => (
        <li key={i.id}>
          <button type="button" onClick={aoAbrir ? () => aoAbrir(i) : undefined} disabled={!aoAbrir}
            className="w-full text-left rounded-2xl border border-gray-100 bg-white px-4 py-3 hover:shadow-md disabled:hover:shadow-none transition">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 line-clamp-1">{i.titulo}</p>
                {i.sub && <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{i.sub}</p>}
              </div>
              <span className="flex items-center gap-1.5 shrink-0">
                <span className="text-sm font-bold tabular-nums text-gray-900">{brl(i.valor)}</span>
                {aoAbrir && <ArrowRight className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />}
              </span>
            </div>
            <span className="block mt-2"><Barra pct={(i.valor / max) * 100} cor={cor} /></span>
          </button>
        </li>
      ))}
    </ul>
  );
}
