// Sincronização automática do banco analítico com o Portal de Acesso à Informação de Moiporá (NucleoGov/SIGEP).
//
// O portal carrega as tabelas pela própria API ("POST /api", parâmetro multi_request). A coleta abre a página
// do portal num navegador do Firecrawl (interact) e, de dentro dele, repete as consultas que a página faz,
// com o órgão 6 (FMS MOIPORÁ) e páginas de 500 registros. Mesmo modelo do painel legis-luxe.
//
// Uso:  node scripts/banco/sincronizar-portal.mjs [conjunto|todos] [ano] [--simular]
//       conjuntos: receita, despesa, contrato, licitacao (grava também os avisos), folha, diaria
// Env:  FIRECRAWL_API_KEY (no GitHub Actions). Sem ela, usa o Firecrawl CLI já autenticado no computador.
//       TRANSPARENCIA_DATABASE_URL ou TRANSPARENCIA_PG* (ver .env.example), TRANSPARENCIA_PORTAL_URL (opcional).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { conectar } from "./conexao.mjs";
import { gravar } from "./gravar.mjs";
import { brl, chaveRegistro, dataISO, numeroBR } from "../../src/lib/transparenciaDados.js";

const PORTAL = (process.env.TRANSPARENCIA_PORTAL_URL || "https://acessoainformacao.moipora.go.gov.br").replace(/\/$/, "");
const ORGAO = process.env.TRANSPARENCIA_ORGAO_ID || "6"; // 6 = FMS MOIPORÁ no portal
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const SIMULAR = process.argv.includes("--simular");
const ALVO = args[0] || "todos";
const ANO = Number(args[1]) || new Date().getFullYear();
const HOJE = new Date();
const MESES = Array.from({ length: ANO < HOJE.getFullYear() ? 12 : HOJE.getMonth() + 1 }, (_, i) => i + 1);
const pad = (n) => String(n).padStart(2, "0");
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------- Firecrawl: API (GitHub Actions) ou CLI (computador local) ----------

const FC_KEY = process.env.FIRECRAWL_API_KEY || "";
const FC_API = "https://api.firecrawl.dev/v2";

async function firecrawlApi(method, rota, body) {
  for (let tentativa = 1; ; tentativa++) {
    const r = await fetch(FC_API + rota, {
      method, headers: { Authorization: `Bearer ${FC_KEY}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    const limite = r.status === 429 || /rate limit/i.test(String(data.error ?? ""));
    if (limite && tentativa <= 8) {
      const s = Number(String(data.error ?? "").match(/retry after (\d+)s/i)?.[1]) || 20;
      console.log(`  limite de chamadas do Firecrawl: aguardando ${s + 2}s`);
      await espera((s + 2) * 1000);
      continue;
    }
    if (!r.ok || data.success === false) throw new Error(`Firecrawl ${method} ${rota}: ${data.error || r.status}`);
    return data;
  }
}

let CLI = null;
function cli(argumentos) {
  if (!CLI) {
    // Instalação global do CLI: %APPDATA%\npm no Windows; nos demais, o que `npm root -g` informar.
    const raiz = process.env.FIRECRAWL_CLI_ROOT
      || (process.platform === "win32" && process.env.APPDATA ? path.join(process.env.APPDATA, "npm", "node_modules")
        : execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim());
    CLI = path.join(raiz, "firecrawl-cli", "dist", "index.js");
  }
  for (let tentativa = 1; ; tentativa++) {
    // O CLI escreve avisos (ex.: "Scrape ID") no stderr: devolve as duas saídas juntas.
    const r = spawnSync(process.execPath, [CLI, ...argumentos], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const msg = `${r.stdout || ""}\n${r.stderr || ""}`;
    if (r.status === 0 && !/^Error:/m.test(msg)) return msg;
    if (/rate limit/i.test(msg) && tentativa <= 8) { console.log("  limite de chamadas do Firecrawl: aguardando 25s"); spawnSync(process.execPath, ["-e", "setTimeout(()=>{},25000)"]); continue; }
    throw new Error(`Firecrawl CLI: ${msg.split("\n").filter(Boolean).slice(-3).join(" ")}`);
  }
}

const PAGINA_DE_ABERTURA = `${PORTAL}/cidadao/transparencia/despesas_sgp`;
const temp = mkdtempSync(path.join(tmpdir(), "fms-sync-"));

const navegador = {
  async abrir() {
    if (FC_KEY) {
      const s = await firecrawlApi("POST", "/scrape", { url: PAGINA_DE_ABERTURA, formats: ["markdown"], waitFor: 1500, maxAge: 0 });
      return s.data?.metadata?.scrapeId;
    }
    const saida = cli(["scrape", PAGINA_DE_ABERTURA, "--format", "markdown", "--wait-for", "1500", "-o", path.join(temp, "abertura.md")]);
    return saida.match(/Scrape ID:\s*([\w-]+)/)?.[1];
  },
  async executar(id, codigo) {
    if (FC_KEY) {
      const r = await firecrawlApi("POST", `/scrape/${id}/interact`, { code: codigo, language: "node", timeout: 280 });
      return String(r.stdout || r.result || "");
    }
    const arq = path.join(temp, "saida.txt");
    cli(["interact", "-s", id, "--code", codigo, "--timeout", "280", "-o", arq]);
    return readFileSync(arq, "utf8");
  },
  async fechar(id) {
    if (!id) return;
    if (FC_KEY) await firecrawlApi("DELETE", `/scrape/${id}/interact`).catch(() => {});
    else try { cli(["interact", "stop", id]); } catch { /* sessão já encerrada */ }
  },
};

// Executado dentro do navegador: chama a API do portal para cada consulta de CONSULTAS, a partir de
// INICIO, em páginas de TAM registros, e para perto de 500 KB ou de 200 s (a próxima chamada continua dali).
const COLETOR = String.raw`await (async () => {
const API = __API__, CONSULTAS = __CONSULTAS__, TAM = 500, PRAZO = Date.now() + 200000, LIMITE = 500000;
let [i, desloc] = __INICIO__;
const registros = [], totais = {};
let bytes = 0;
const enxugar = (o) => { const s = {}; for (const [k, v] of Object.entries(o || {})) if (v !== null && v !== "" && typeof v !== "object") s[k] = typeof v === "string" ? v.trim() : v; return s; };
while (i < CONSULTAS.length && bytes < LIMITE && Date.now() < PRAZO) {
  const params = { ...CONSULTAS[i], limit: desloc + ", " + TAM };
  const r = await page.request.post(API, { form: { multi_request: "true", params: JSON.stringify({ c: params }) }, timeout: 120000 });
  if (!r.ok()) throw new Error("API do portal respondeu " + r.status() + " em " + params.acao);
  const j = (await r.json()).c || {};
  const dados = Array.isArray(j.dados) ? j.dados : Array.isArray(j) ? j : [];
  totais[i] = j.total != null ? Number(j.total) : null;
  for (const d of dados) { const e = enxugar(d); bytes += JSON.stringify(e).length; registros.push([i, e]); }
  desloc += dados.length;
  if (dados.length < TAM || (totais[i] != null && desloc >= totais[i])) { i++; desloc = 0; }
}
console.log(JSON.stringify({ proximo: [i, desloc], fim: i >= CONSULTAS.length, totais, registros }));
})();`;

async function coletar(consultas, rotulo) {
  let id = null, desde = 0, inicio = [0, 0], fim = false, falhas = 0;
  const registros = [], totais = {};
  try {
    for (let chamada = 1; chamada <= 80 && !fim; chamada++) {
      if (id && Date.now() - desde > 5 * 60 * 1000) { await navegador.fechar(id); id = null; }
      if (!id) { id = await navegador.abrir(); desde = Date.now(); if (!id) throw new Error("o Firecrawl não abriu a sessão do navegador"); }
      const codigo = COLETOR.replace("__API__", JSON.stringify(`${PORTAL}/api`))
        .replace("__CONSULTAS__", () => JSON.stringify(consultas)).replace("__INICIO__", JSON.stringify(inicio));
      let saida;
      try { saida = await navegador.executar(id, codigo); }
      catch (e) {
        if (++falhas > 3) throw e;
        console.log(`  [sessão do navegador falhou (${e.message.slice(0, 120)}); abrindo outra ${falhas}/3]`);
        await navegador.fechar(id); id = null; chamada--; continue;
      }
      falhas = 0;
      const linha = saida.trim().split("\n").reverse().find((l) => l.trim().startsWith("{"));
      if (!linha) throw new Error("resposta inesperada do navegador: " + saida.slice(-300));
      const parte = JSON.parse(linha);
      registros.push(...parte.registros);
      Object.assign(totais, parte.totais);
      inicio = parte.proximo; fim = parte.fim;
      console.log(`  ${rotulo}: ${registros.length} registros lidos`);
    }
  } finally { await navegador.fechar(id); }
  if (!fim) throw new Error("a leitura não chegou ao fim da lista do portal");
  return { registros, totais };
}

// ---------- Conjuntos: consulta no portal e conversão para as tabelas ----------

const titulo = (s) => (s ? String(s).toLowerCase().replace(/(^|\s|-|\/)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : s);
const doc = (s) => {
  const d = String(s || "").replace(/\D/g, "");
  if (d.length === 14) return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  return s || null;
};

const assinatura = (d) => {
  const f = dataISO(d.data_firmatura), i = dataISO(d.inicio_vigencia);
  return f && i && f > i ? dataISO(d.data_publicacao) || i : f || dataISO(d.data_publicacao);
};

const CONJUNTOS = {
  despesa: {
    consultas: () => [{ acao: "despesas_sgp/listar", orgao: ORGAO, datamin: `01/01/${ANO}`, datamax: `31/12/${ANO}` }],
    converter: ([, d]) => ({
      exercicio: ANO, numero: d.numero_empenho, data: dataISO(d.data), favorecido: d.fornecedor, cpf_cnpj: d.cpf_cnpj,
      descricao: d.historico, categoria: d.elemento, fonte_recurso: d.fonte, processo: d.numero_processo,
      valor_empenhado: numeroBR(d.valor_empenho), valor_liquidado: numeroBR(d.valor_total_liquidacoes), valor_pago: numeroBR(d.valor_total_pagamentos),
      observacao: [d.funcao, d.subfuncao, d.programa, d.atividade, d.licitacao_numero && `Licitação ${d.licitacao_modalidade || ""} ${d.licitacao_numero}`].filter(Boolean).join(" · ") || null,
      dados_origem: d,
    }),
    escopo: () => ({ exercicios: [ANO] }),
  },
  receita: {
    consultas: () => MESES.map((mes) => ({ acao: "receitas_sgp/listar", orgao: ORGAO, ano: ANO, mes })),
    converter: ([, d]) => ({
      exercicio: ANO, data: `${d.ano || ANO}-${pad(d.mes)}-01`, categoria: d.codigo, descricao: d.descricao,
      fonte_recurso: d.nat_origem || d.nat_categoria_economica, valor_realizado: numeroBR(d.valor_total_arrecadado_mes),
      valor_orcado: numeroBR(d.valor_orcado), dados_origem: d,
    }),
    // A previsão é anual: fica só na linha do mês mais recente de cada receita, para não ser somada 12 vezes.
    ajustar: (bruta) => {
      // A API repete cada receita no mesmo mês: as linhas são iguais, menos o orçado (uma traz o valor,
      // a outra zero). Junta as duas, para o arrecadado não ser somado em dobro.
      const juntas = new Map();
      for (const r of bruta) {
        const k = `${r.categoria}|${r.descricao}|${r.data}`;
        const j = juntas.get(k);
        if (!j) { juntas.set(k, { ...r }); continue; }
        j.valor_realizado = Math.max(Number(j.valor_realizado) || 0, Number(r.valor_realizado) || 0);
        j.valor_orcado = Math.max(Number(j.valor_orcado) || 0, Number(r.valor_orcado) || 0) || null;
      }
      const lista = [...juntas.values()];
      // O orçado só vem em alguns meses: vale o maior informado no ano para aquela receita.
      const ultimo = new Map(), orcado = new Map();
      for (const r of lista) {
        if (!ultimo.has(r.categoria) || r.data > ultimo.get(r.categoria).data) ultimo.set(r.categoria, r);
        orcado.set(r.categoria, Math.max(orcado.get(r.categoria) || 0, Number(r.valor_orcado) || 0));
      }
      const finais = new Set(ultimo.values());
      // Filtra antes de transformar: a linha final (que leva a previsão) fica mesmo com o mês zerado.
      return lista
        .filter((r) => finais.has(r) || r.valor_realizado)
        .map((r) => { const { valor_orcado, ...o } = r; return { ...o, valor_previsto: finais.has(r) ? orcado.get(r.categoria) || null : null }; });
    },
    escopo: () => ({ exercicios: [ANO] }),
  },
  folha: {
    consultas: () => MESES.map((mes) => {
      const ultimoDia = new Date(ANO, mes, 0).getDate();
      return { acao: "servidores_sgp/listar", orgao: ORGAO, ano: ANO, mes, periodo_inicial: `${ANO}-${pad(mes)}-01`, periodo_final: `${ANO}-${pad(mes)}-${ultimoDia}` };
    }),
    converter: ([, d]) => ({
      exercicio: ANO, data: `${d.ano || ANO}-${pad(d.mes)}-01`, favorecido: d.nome, cpf_cnpj: d.cpf, cargo: d.cargo, lotacao: d.lotacao,
      vinculo: d.vinculo, tipo_folha: d.tipo_folha, valor_bruto: numeroBR(d.total_proventos), valor_descontos: numeroBR(d.total_descontos),
      valor_liquido: numeroBR(d.total_liquido),
      observacao: [d.matricula && `Matrícula ${d.matricula}`, d.data_admissao && `admissão em ${d.data_admissao}`, d.carga_horaria_semanal && `${d.carga_horaria_semanal}h semanais`].filter(Boolean).join(" · ") || null,
      dados_origem: d,
    }),
    escopo: () => ({ exercicios: [ANO] }),
  },
  diaria: {
    consultas: () => [{ acao: "diarias_sgp/listar", orgao: ORGAO, datamin: `01/01/${ANO}`, datamax: `31/12/${ANO}` }],
    converter: ([, d]) => ({
      exercicio: ANO, numero: d.liquidacao != null ? String(d.liquidacao) : null, favorecido: d.favorecido, cargo: d.cargo, destino: d.destino,
      data: dataISO(d.data_saida), data_fim: dataISO(d.data_chegada), descricao: d.descricao, valor: numeroBR(d.valor),
      observacao: d.quantidade ? `${d.quantidade} diária(s)` : null, dados_origem: d,
    }),
    escopo: () => ({ exercicios: [ANO] }),
  },
  contrato: {
    consultas: () => [{ acao: "contratos_sgp/listar", orgao: ORGAO }],
    converter: ([, d]) => ({
      exercicio: Number(d.ano) || Number(dataISO(d.data_firmatura)?.slice(0, 4)) || ANO, numero: d.label || d.numero,
      favorecido: d.contratado_nome, cpf_cnpj: doc(d.contratado_documento), descricao: d.objeto, valor: numeroBR(d.valor),
      // O portal às vezes traz a firmatura igual ao fim da vigência (depois do início): aí vale a publicação.
      data: assinatura(d), data_inicio: dataISO(d.inicio_vigencia), data_fim: dataISO(d.fim_vigencia),
      processo: d.numero_processo, situacao: titulo(d.situacao),
      observacao: [d.tipo, d.fiscal_contrato && `Fiscal: ${d.fiscal_contrato}`].filter(Boolean).join(" · ") || null,
      dados_origem: d,
    }),
    escopo: () => ({ todos: true }),
  },
  licitacao: {
    consultas: () => [{ acao: "licitacoes_sgp/listar", orgao: ORGAO, dispensas: 0, fracassadas_desertas: 0, abertas: 0 }],
    converter: ([, d]) => ({
      exercicio: Number(d.ano) || ANO, numero: d.numero_ano || d.numero, modalidade: d.modalidade, descricao: d.descricao,
      data: dataISO(d.data_abertura) || dataISO(d.data_publicacao), valor: numeroBR(d.valor_estimado), situacao: titulo(d.situacao),
      dados_origem: d,
    }),
    escopo: () => ({ todos: true }),
    // Cada licitação publicada também é um aviso: data de publicação e data da sessão pública.
    derivados: {
      aviso_licitacao: ([, d]) => ({
        exercicio: Number(d.ano) || ANO, numero: d.numero_ano || d.numero, modalidade: d.modalidade, descricao: d.descricao,
        data: dataISO(d.data_publicacao), data_inicio: dataISO(d.data_abertura), valor: numeroBR(d.valor_estimado), situacao: titulo(d.situacao),
        dados_origem: d,
      }),
    },
  },
};

function preparar(dataset, brutos, converter, ajustar) {
  let lista = brutos.map(converter).map((r) => ({ ...r, tipo: dataset, origem: "portal", publicado: true }));
  if (ajustar) lista = ajustar(lista);
  const vistos = new Map();
  for (const r of lista) {
    let chave = chaveRegistro(dataset, r);
    if (vistos.has(chave)) chave += `|${r.dados_origem?.id ?? vistos.size}`; // mesmo registro repetido no portal
    vistos.set(chave, { ...r, chave });
  }
  return [...vistos.values()];
}

async function sincronizar(nome, pool) {
  const conj = CONJUNTOS[nome];
  if (!conj) throw new Error(`conjunto desconhecido "${nome}". Disponíveis: ${Object.keys(CONJUNTOS).join(", ")}`);
  console.log(`> ${nome} ${conj.escopo().todos ? "(todos os anos)" : ANO}`);
  const { registros } = await coletar(conj.consultas(), nome);
  const saidas = [[nome, preparar(nome, registros, conj.converter, conj.ajustar)]];
  for (const [derivado, conv] of Object.entries(conj.derivados || {})) saidas.push([derivado, preparar(derivado, registros, conv)]);

  for (const [dataset, lista] of saidas) {
    const soma = lista.reduce((s, r) => s + (r.valor_pago ?? r.valor_realizado ?? r.valor_bruto ?? r.valor ?? 0), 0);
    console.log(`  ${dataset}: ${lista.length} registros · soma ${brl(soma)}`);
    if (SIMULAR) {
      const arq = `sync-${dataset}-${ANO}.json`;
      writeFileSync(arq, JSON.stringify(lista.slice(0, 50).map(({ dados_origem, ...r }) => r), null, 1));
      console.log(`  simulação: amostra salva em ${arq} (nada gravado)`);
      continue;
    }
    // Lista vazia não apaga nada: pode ser falha passageira do portal.
    const r = await gravar(pool, dataset, lista, {
      origem: "portal", removerAusentes: lista.length > 0, escopo: conj.escopo(), lidos: registros.length,
      detalhes: { fonte: PORTAL, orgao: ORGAO, ano: ANO },
    });
    console.log(`  ✓ #${r.syncId}: ${r.inseridos} novos, ${r.atualizados} atualizados, ${r.removidos} removidos`);
  }
}

const nomes = ALVO === "todos" ? Object.keys(CONJUNTOS) : [ALVO];
const pool = SIMULAR ? null : await conectar();
let falhas = 0;
try {
  for (const nome of nomes) {
    try { await sincronizar(nome, pool); }
    catch (e) { falhas++; console.error(`  ERRO em ${nome}: ${e.message}`); }
  }
} finally {
  if (pool) await pool.end();
  rmSync(temp, { recursive: true, force: true });
}
process.exit(falhas ? 1 : 0);
