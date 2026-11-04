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

// Registros publicados de um conjunto/ano para o portal: os do banco analítico (sincronizados do portal
// de Moiporá pela função consultarTransparencia) mais os cadastrados à mão no painel. Na mesma chave,
// vale o do banco. Se a função estiver fora do ar, o portal mostra ao menos os cadastrados no painel.
async function consultarBanco(dataset, exercicio) {
  let erro;
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    if (tentativa) await new Promise((ok) => setTimeout(ok, 800 * tentativa));
    try {
      const r = await base44.functions.invoke("consultarTransparencia", { acao: "registros", conjunto: dataset, exercicio: Number(exercicio) });
      if (Array.isArray(r?.data?.registros)) return r.data.registros;
      erro = new Error(r?.data?.error || "Resposta inválida do banco analítico");
    } catch (e) {
      // 503: banco ainda não configurado no app. Não adianta repetir.
      if (e?.response?.status === 503 || e?.status === 503) return null;
      erro = e;
    }
  }
  throw erro;
}

export async function buscarRegistrosPublicos(dataset, exercicio) {
  const [banco, doPainel] = await Promise.all([
    consultarBanco(dataset, exercicio).then((v) => ({ ok: true, v }), (e) => ({ ok: false, e })),
    buscarTodosFMS({ tipo: dataset, exercicio: Number(exercicio), publicado: true }).catch(() => []),
  ]);
  // Falha do banco sem nada no painel: deixa o erro subir, para a tela tentar de novo em vez de
  // guardar uma lista vazia como se não houvesse dados.
  if (!banco.ok) { if (doPainel.length) return doPainel; throw banco.e; }
  const doBanco = banco.v;
  if (!doBanco) return doPainel;
  const chaves = new Set(doBanco.map((r) => r.chave));
  return [...doBanco, ...doPainel.filter((r) => !r.chave || !chaves.has(r.chave))]
    .sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")));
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
