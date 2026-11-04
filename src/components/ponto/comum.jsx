import React from "react";

// Funções e tabelas comuns da página pública do Ponto Eletrônico.

export const COR_PONTO = "#0F766E";

// 117.33 -> "117h20"
export const horas = (h) => {
  const m = Math.round((Number(h) || 0) * 60);
  return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
};

// "VALÉRIA SANTOS MENDES" / "josiel cassio" -> "Valéria Santos Mendes" / "Josiel Cassio"
const MINUSCULAS = new Set(["da", "de", "do", "das", "dos", "e"]);
export const nomeProprio = (n = "") =>
  n.trim().toLowerCase().split(/\s+/).map((p, i) => (i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(" ");

export const JORNADA = {
  fixed: { rotulo: "Expediente fixo", curto: "Expediente" },
  shift: { rotulo: "Escala de plantão", curto: "Plantão" },
  "12x36": { rotulo: "Plantão 12x36", curto: "12x36" },
};
export const jornadaDe = (t) => JORNADA[t] || { rotulo: t || "Não informada", curto: t || "—" };

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
// "2026-10" -> "outubro de 2026" / curto: "out/2026"
export const mesExtenso = (c = "") => { const [a, m] = c.split("-"); return m ? `${MESES[+m - 1]} de ${a}` : ""; };
export const mesCurto = (c = "") => { const [a, m] = c.split("-"); return m ? `${MESES[+m - 1].slice(0, 3)}/${a}` : ""; };
export const mesCorrente = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

// Percentual das horas registradas em relação às previstas (null quando não há jornada prevista).
export const percentual = (s) => (Number(s.expected_hours) > 0 ? (Number(s.worked_hours) || 0) / Number(s.expected_hours) * 100 : null);

// Faixas usadas no panorama e no filtro. Só descrevem a relação entre horas registradas e previstas.
export const FAIXAS = [
  { id: "sem", rotulo: "Sem registro no mês", curto: "Sem registro", cor: "#94A3B8", testa: (s) => !(Number(s.worked_hours) > 0) },
  { id: "baixa", rotulo: "Menos da metade das horas", curto: "Até 49%", cor: "#F59E0B", testa: (s) => Number(s.worked_hours) > 0 && (percentual(s) ?? 100) < 50 },
  { id: "media", rotulo: "Entre metade e 89% das horas", curto: "50% a 89%", cor: "#0EA5E9", testa: (s) => { const p = percentual(s); return Number(s.worked_hours) > 0 && p != null && p >= 50 && p < 90; } },
  { id: "alta", rotulo: "90% das horas ou mais", curto: "90% ou mais", cor: "#10B981", testa: (s) => { const p = percentual(s); return Number(s.worked_hours) > 0 && p != null && p >= 90; } },
];
export const faixaDe = (s) => FAIXAS.find((f) => f.testa(s)) || FAIXAS[0];

// Cores da situação oficial (do servidor no mês e de cada dia da folha).
export const tomSituacao = (s = "") => {
  if (/regular|cumprid|complet/i.test(s)) return { fundo: "bg-emerald-50 text-emerald-700 border-emerald-200", ponto: "#10B981" };
  if (/pendente|incomplet|atraso|parcial/i.test(s)) return { fundo: "bg-amber-50 text-amber-800 border-amber-200", ponto: "#F59E0B" };
  if (/aus[eê]ncia|falta/i.test(s)) return { fundo: "bg-rose-50 text-rose-700 border-rose-200", ponto: "#F43F5E" };
  if (/sem registro/i.test(s)) return { fundo: "bg-gray-50 text-gray-500 border-gray-200", ponto: "#CBD5E1" };
  return { fundo: "bg-sky-50 text-sky-700 border-sky-200", ponto: "#0EA5E9" }; // folga, feriado, atestado, férias...
};

// Planilha (CSV) da lista que está na tela.
export function baixarCsv(servidores, competencia) {
  const cab = ["Servidor", "Cargo", "Unidade", "Jornada", "Competência", "Horas previstas", "Horas registradas", "Percentual", "Dias trabalhados", "Situação"];
  const linhas = servidores.map((s) => [nomeProprio(s.name), s.position, s.unit_name, jornadaDe(s.schedule_type).rotulo, competencia,
    String(s.expected_hours ?? "").replace(".", ","), String(s.worked_hours ?? "").replace(".", ","),
    percentual(s) == null ? "" : `${Math.round(percentual(s))}%`, s.worked_days ?? "", s.situation ?? ""]);
  const csv = [cab, ...linhas].map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `ponto-eletronico-${competencia}.csv` });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// Anel de progresso.
export function Anel({ valor, cor = COR_PONTO, tamanho = 120, espessura = 12, fundo = "#E5E7EB", children }) {
  const r = (tamanho - espessura) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, Number(valor) || 0));
  return (
    <div className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} className="-rotate-90" aria-hidden="true">
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" stroke={fundo} strokeWidth={espessura} />
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" stroke={cor} strokeWidth={espessura} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (v / 100) * c} style={{ transition: "stroke-dashoffset .8s ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
