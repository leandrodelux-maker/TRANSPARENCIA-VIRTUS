// Carga do banco analítico a partir de um arquivo exportado no portal oficial de Moiporá.
// (A sincronização automática, sem arquivo, é feita por sincronizar-portal.mjs.)
//
// No portal: escolha o órgão "FMS MOIPORÁ", o período e clique em EXPORTAR > CSV (ou TXT/JSON).
// Depois:
//   npm run db:sync -- <conjunto> <arquivo> [exercicio] [--substituir] [--simular]
//   conjunto: receita | despesa | contrato | licitacao | aviso_licitacao | folha | diaria
//   exercicio: opcional; sem ele, o ano vem da data de cada linha
//   --substituir: apaga os registros do exercício antes de gravar
//   --simular: lê e mostra o resultado sem gravar nada
//
// Ex.: npm run db:sync -- despesa C:\Downloads\despesas_fms_2026.csv 2026
import { readFile } from "node:fs/promises";
import path from "node:path";
import { conectar } from "./conexao.mjs";
import { TABELA, gravar } from "./gravar.mjs";
import { DATASETS, brl, chaveRegistro, converterLinhas, lerTabela, sugerirMapeamento } from "../../src/lib/transparenciaDados.js";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const [dataset, arquivo, anoArg] = args.filter((a) => !a.startsWith("--"));

if (!TABELA[dataset] || !arquivo) {
  console.error("Uso: npm run db:sync -- <receita|despesa|contrato|licitacao|aviso_licitacao|folha|diaria> <arquivo> [exercicio] [--substituir] [--simular]");
  process.exit(1);
}
const exercicio = anoArg ? Number(anoArg) : null;
const ORGAO = new RegExp(process.env.TRANSPARENCIA_ORGAO_REGEX || "FMS|FUNDO MUNICIPAL DE SA[UÚ]DE", "i");

// ---------- Leitura do arquivo ----------
const buf = await readFile(arquivo);
let texto = new TextDecoder("utf-8").decode(buf);
if (texto.includes("\uFFFD")) texto = new TextDecoder("windows-1252").decode(buf); // exportações do Excel/portal em Latin-1

let tabela;
if (/\.json$/i.test(arquivo) || /^\s*[[{]/.test(texto)) {
  let j = JSON.parse(texto);
  if (!Array.isArray(j)) j = j.dados || j.data || j.registros || j.items || Object.values(j).find(Array.isArray) || [];
  const cab = [...new Set(j.flatMap((o) => Object.keys(o)))];
  tabela = { cabecalho: cab, linhas: j.map((o) => cab.map((k) => (o[k] == null ? "" : String(o[k])))) };
} else {
  tabela = lerTabela(texto);
}
if (!tabela.cabecalho.length) { console.error("Arquivo vazio ou sem cabeçalho."); process.exit(1); }

// Se o arquivo trouxer a coluna de órgão/entidade, mantém só o Fundo Municipal de Saúde.
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const colOrgao = tabela.cabecalho.findIndex((h) => /^(orgao|entidade|unidade gestora|unidade|ug)$/.test(norm(h).trim()));
let linhas = tabela.linhas;
if (colOrgao >= 0) {
  const antes = linhas.length;
  linhas = linhas.filter((l) => ORGAO.test(l[colOrgao] || ""));
  console.log(`Filtro de órgão (coluna "${tabela.cabecalho[colOrgao]}"): ${linhas.length} de ${antes} linhas são do FMS.`);
} else {
  console.log("Arquivo sem coluna de órgão: considerando que já foi exportado com o filtro FMS MOIPORÁ.");
}

const mapa = sugerirMapeamento(dataset, tabela.cabecalho);
const def = DATASETS[dataset];
console.log(`\nColunas do arquivo: ${tabela.cabecalho.join(" | ")}`);
console.log("Mapeamento:");
for (const c of def.campos) console.log(`  ${c.label.padEnd(28)} <- ${mapa[c.key] != null ? tabela.cabecalho[mapa[c.key]] : "(não encontrado)"}`);

const registros = converterLinhas(dataset, linhas, mapa, exercicio)
  .map((r) => ({ ...r, exercicio: r.exercicio || Number(r.data?.slice(0, 4)) || new Date().getFullYear(), origem: "csv" }));
// Recalcula a chave caso o exercício tenha sido ajustado acima.
const unicos = new Map();
for (const r of registros) { r.chave = chaveRegistro(dataset, r); unicos.set(r.chave, r); }
const lista = [...unicos.values()];
const exercicios = [...new Set(lista.map((r) => r.exercicio))].sort();

console.log(`\nLinhas lidas: ${linhas.length} · registros válidos: ${registros.length} · únicos: ${lista.length} · exercícios: ${exercicios.join(", ")}`);
if (def.valorPrincipal) console.log(`Soma de "${def.campos.find((c) => c.key === def.valorPrincipal).label}": ${brl(lista.reduce((s, r) => s + (r[def.valorPrincipal] || 0), 0))}`);
if (!lista.length) { console.error("Nenhum registro válido. Confira se o arquivo é o certo para o conjunto escolhido."); process.exit(1); }
if (flags.has("--simular")) { console.log("\n--simular: nada foi gravado. Exemplo:", lista[0]); process.exit(0); }

// ---------- Gravação ----------
const pool = await conectar();
try {
  const r = await gravar(pool, dataset, lista, {
    origem: "csv", substituir: flags.has("--substituir"), lidos: linhas.length,
    detalhes: { arquivo: path.basename(arquivo), mapeamento: mapa },
    aoProgredir: (feito, total) => process.stdout.write(`\rGravando... ${feito}/${total}`),
  });
  console.log(`\n\n✓ Sincronização #${r.syncId} concluída em "${TABELA[dataset]}": ${r.inseridos} novos, ${r.atualizados} atualizados${r.removidos ? `, ${r.removidos} removidos antes` : ""}.`);
} catch (err) {
  console.error(`\n✗ Falhou: ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
