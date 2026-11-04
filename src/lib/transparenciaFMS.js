import { base44 } from "@/api/base44Client";
import { DATASETS, dataBR, MESES } from "./transparenciaDados.js";

export * from "./transparenciaDados.js";

// ---------- Exportação ----------

export function baixarCSV(nome, dataset, registros) {
  const def = DATASETS[dataset];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const valor = (c, r) => {
    const v = r[c.key];
    if (v == null) return "";
    if (c.tipo === "moeda") return Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
    if (c.tipo === "data") return dataBR(v);
    return v;
  };
  const campos = def.campos.filter((c) => c.tipo !== "url" || registros.some((r) => r[c.key]));
  const csv = "﻿" + ["Exercício", ...campos.map((c) => c.label)].join(";") + "\n" +
    registros.map((r) => [r.exercicio, ...campos.map((c) => valor(c, r))].map(esc).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `${nome}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- Acesso aos dados ----------

export async function buscarTodosFMS(filtro, limite = 20000) {
  let out = [], cursor;
  do {
    const p = await base44.entities.TransparenciaFMS.filter(filtro, { limit: 1000, cursor, sort: "-data" });
    const itens = Array.isArray(p) ? p : p.items || [];
    out = out.concat(itens);
    if (Array.isArray(p) || !p.has_more) break;
    cursor = p.next_cursor;
  } while (cursor && out.length < limite);
  return out;
}

export async function criarEmLote(registros, aoProgredir) {
  const ent = base44.entities.TransparenciaFMS;
  const lote = 100;
  let feitos = 0;
  for (let i = 0; i < registros.length; i += lote) {
    const parte = registros.slice(i, i + lote);
    if (typeof ent.bulkCreate === "function") await ent.bulkCreate(parte);
    else for (const r of parte) await ent.create(r);
    feitos += parte.length;
    aoProgredir?.(feitos, registros.length);
  }
}

export async function excluirEmLote(ids, aoProgredir) {
  let feitos = 0;
  for (let i = 0; i < ids.length; i += 10) {
    await Promise.all(ids.slice(i, i + 10).map((id) => base44.entities.TransparenciaFMS.delete(id)));
    feitos = Math.min(ids.length, i + 10);
    aoProgredir?.(feitos, ids.length);
  }
}

export const anosDisponiveis = (inicio = 2021) => {
  const atual = new Date().getFullYear();
  return Array.from({ length: atual - inicio + 1 }, (_, i) => atual - i);
};

export const somar = (lista, k) => lista.reduce((s, r) => s + (Number(r[k]) || 0), 0);

export function porMes(lista, campos) {
  const meses = MESES.map((m) => ({ mes: m, ...Object.fromEntries(campos.map((c) => [c, 0])) }));
  for (const r of lista) {
    if (!r.data) continue;
    const i = Number(r.data.slice(5, 7)) - 1;
    if (i < 0 || i > 11) continue;
    for (const c of campos) meses[i][c] += Number(r[c]) || 0;
  }
  return meses;
}

export function topFavorecidos(lista, k = "valor_pago", n = 5) {
  const mapa = new Map();
  for (const r of lista) {
    if (!r.favorecido) continue;
    mapa.set(r.favorecido, (mapa.get(r.favorecido) || 0) + (Number(r[k]) || 0));
  }
  return [...mapa.entries()].map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor).slice(0, n);
}

export const diasAte = (iso) => {
  if (!iso) return null;
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const d = new Date(`${iso.slice(0, 10)}T00:00:00`);
  return Math.round((d - hoje) / 86400000);
};
