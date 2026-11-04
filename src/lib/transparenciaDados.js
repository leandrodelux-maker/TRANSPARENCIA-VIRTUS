// Regras puras dos conjuntos de dados do FMS (sem navegador e sem base44).
// Usadas pelo site (importação no painel) e pelos scripts de sincronização com o banco analítico.

// ---------- Formatação ----------

export const brl = (n) => (n == null || n === "" || isNaN(n) ? "—" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
export const brlCurto = (n) => {
  const v = Number(n) || 0;
  const abs = Math.abs(v);
  if (abs >= 1e6) return `R$ ${(v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} mi`;
  if (abs >= 1e3) return `R$ ${(v / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`;
  return brl(v);
};
export const dataBR = (iso) => {
  if (!iso) return "—";
  const [a, m, d] = String(iso).slice(0, 10).split("-");
  return d && m && a ? `${d}/${m}/${a}` : iso;
};
export const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const MESES_LONGOS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

// "1.234,56" / "R$ 1.234,56" / "1234.56" / "(1.234,56)" -> número
export function numeroBR(v) {
  if (v == null) return null;
  if (typeof v === "number") return v;
  let s = String(v).trim();
  if (!s || s === "-" || s === "—") return null;
  const negativo = /^\(.*\)$/.test(s) || s.includes("-");
  s = s.replace(/[^\d,.]/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, "");
  const n = Number(s);
  return isNaN(n) ? null : negativo ? -Math.abs(n) : n;
}

// "29/10/2026", "29/10/26", "2026-10-29", "10/2026" -> "2026-10-29"
export function dataISO(v) {
  if (!v) return null;
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m) {
    const ano = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${ano}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  m = s.match(/^(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[2]}-${m[1].padStart(2, "0")}-01`;
  // "Outubro/2026", "out/2026", "Outubro de 2026" (competência da folha)
  m = semAcento(s).toLowerCase().match(/^([a-z]{3,9})\.?\s*(?:\/|de|-)?\s*(\d{4})$/);
  if (m) {
    const i = MESES_LONGOS.findIndex((nome) => semAcento(nome).toLowerCase().startsWith(m[1].slice(0, 3)));
    if (i >= 0) return `${m[2]}-${String(i + 1).padStart(2, "0")}-01`;
  }
  return null;
}

const semAcento = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// ---------- Conjuntos de dados ----------
// campos: usados no formulário, na importação (aliases = nomes de coluna reconhecidos) e no detalhe.
// colunas: o que aparece na tabela pública.

const C = {
  numero: (label = "Número", aliases = []) => ({ key: "numero", label, tipo: "texto", aliases: ["numero", "nº", "n°", "no", "num", ...aliases] }),
  data: (label = "Data", aliases = []) => ({ key: "data", label, tipo: "data", aliases: ["data", "dt", ...aliases] }),
  descricao: (label = "Descrição", aliases = []) => ({ key: "descricao", label, tipo: "textarea", aliases: ["descricao", "historico", "especificacao", ...aliases] }),
  favorecido: (label = "Favorecido", aliases = []) => ({ key: "favorecido", label, tipo: "texto", aliases: ["favorecido", "credor", "fornecedor", "razao social", "nome", ...aliases] }),
  cpf_cnpj: { key: "cpf_cnpj", label: "CPF/CNPJ", tipo: "texto", aliases: ["cpf/cnpj", "cnpj", "cpf", "cpf cnpj", "documento"] },
  processo: { key: "processo", label: "Processo", tipo: "texto", aliases: ["processo", "nº processo", "processo administrativo", "licitacao"] },
  situacao: (opcoes) => ({ key: "situacao", label: "Situação", tipo: "texto", opcoes, aliases: ["situacao", "status", "fase"] }),
  modalidade: { key: "modalidade", label: "Modalidade", tipo: "texto", opcoes: ["Pregão Eletrônico", "Pregão Presencial", "Concorrência", "Concorrência Eletrônica", "Dispensa", "Dispensa Eletrônica", "Inexigibilidade", "Credenciamento", "Chamamento Público", "Adesão a Ata"], aliases: ["modalidade", "tipo de licitacao"] },
  fonte: { key: "fonte_recurso", label: "Fonte de recurso", tipo: "texto", aliases: ["fonte", "fonte de recurso", "fonte recurso", "destinacao"] },
  valor: (key, label, aliases = []) => ({ key, label, tipo: "moeda", aliases }),
  link: { key: "link", label: "Link oficial", tipo: "url", aliases: ["link", "url"] },
  observacao: { key: "observacao", label: "Observação", tipo: "textarea", aliases: ["observacao", "obs"] },
};

const CARGO = { key: "cargo", label: "Cargo / Função", tipo: "texto", aliases: ["cargo", "cargo/funcao", "cargo funcao", "funcao"] };
const LOTACAO = { key: "lotacao", label: "Lotação", tipo: "texto", aliases: ["lotacao", "setor", "unidade", "secretaria", "local de trabalho"] };

export const DATASETS = {
  receita: {
    label: "Receitas",
    singular: "receita",
    campos: [
      C.data("Data / Mês de referência", ["mes", "competencia", "data lancamento"]),
      { key: "categoria", label: "Natureza da receita", tipo: "texto", aliases: ["natureza", "receita", "classificacao", "codigo", "rubrica", "categoria"] },
      C.descricao("Descrição", ["especificacao", "descricao da receita"]),
      { ...C.fonte },
      C.valor("valor_previsto", "Previsto", ["previsto", "previsao", "previsao atualizada", "orcado", "valor previsto"]),
      C.valor("valor_realizado", "Arrecadado", ["arrecadado", "realizado", "arrecadacao", "valor arrecadado", "valor", "recebido"]),
      C.observacao,
    ],
    colunas: ["data", "categoria", "descricao", "fonte_recurso", "valor_previsto", "valor_realizado"],
    chave: ["data", "categoria", "descricao", "fonte_recurso"],
    valorPrincipal: "valor_realizado",
    busca: ["descricao", "categoria", "fonte_recurso"],
  },
  despesa: {
    label: "Despesas",
    singular: "despesa",
    campos: [
      C.numero("Empenho", ["empenho", "nº empenho", "numero empenho"]),
      C.favorecido("Favorecido"),
      C.cpf_cnpj,
      C.data("Data", ["data empenho", "emissao"]),
      C.descricao("Descrição", ["objeto"]),
      { key: "categoria", label: "Elemento / Classificação", tipo: "texto", aliases: ["elemento", "natureza", "natureza da despesa", "classificacao", "dotacao", "funcional"] },
      { ...C.fonte },
      C.valor("valor_empenhado", "Empenhado", ["empenhado", "valor empenhado"]),
      C.valor("valor_liquidado", "Liquidado", ["liquidado", "valor liquidado"]),
      C.valor("valor_pago", "Pago", ["pago", "valor pago"]),
      C.processo,
      C.observacao,
    ],
    colunas: ["numero", "favorecido", "data", "descricao", "valor_empenhado", "valor_liquidado", "valor_pago"],
    chave: ["numero", "data", "favorecido"],
    valorPrincipal: "valor_pago",
    busca: ["numero", "favorecido", "descricao", "cpf_cnpj", "categoria"],
  },
  contrato: {
    label: "Contratos",
    singular: "contrato",
    campos: [
      C.numero("Nº do contrato", ["contrato", "nº contrato", "numero contrato"]),
      C.favorecido("Contratado", ["contratado", "contratada", "empresa"]),
      C.cpf_cnpj,
      C.descricao("Objeto", ["objeto"]),
      C.valor("valor", "Valor", ["valor", "valor global", "valor total", "valor do contrato"]),
      C.data("Assinatura", ["assinatura", "data assinatura"]),
      { key: "data_inicio", label: "Início da vigência", tipo: "data", aliases: ["inicio", "inicio vigencia", "vigencia inicial", "data inicio"] },
      { key: "data_fim", label: "Fim da vigência", tipo: "data", aliases: ["fim", "termino", "fim vigencia", "vigencia final", "data fim", "vencimento"] },
      C.processo,
      C.situacao(["Vigente", "Encerrado", "Rescindido", "Suspenso"]),
      C.link,
      C.observacao,
    ],
    colunas: ["numero", "favorecido", "descricao", "valor", "data_inicio", "data_fim", "situacao"],
    chave: ["numero"],
    valorPrincipal: "valor",
    busca: ["numero", "favorecido", "descricao", "cpf_cnpj", "processo"],
    anexo: "Contrato (PDF)",
  },
  licitacao: {
    label: "Licitações",
    singular: "licitação",
    campos: [
      C.numero("Nº da licitação", ["licitacao", "nº licitacao", "edital"]),
      C.modalidade,
      C.descricao("Objeto", ["objeto"]),
      C.data("Data de abertura", ["abertura", "data abertura", "data da sessao"]),
      C.valor("valor", "Valor estimado", ["valor", "valor estimado", "estimado", "valor homologado"]),
      C.situacao(["Aberta", "Em andamento", "Homologada", "Adjudicada", "Deserta", "Fracassada", "Revogada", "Anulada", "Suspensa"]),
      C.favorecido("Vencedor", ["vencedor", "adjudicatario", "empresa vencedora"]),
      C.processo,
      C.link,
      C.observacao,
    ],
    colunas: ["numero", "modalidade", "descricao", "data", "valor", "situacao"],
    chave: ["numero", "modalidade"],
    valorPrincipal: "valor",
    busca: ["numero", "modalidade", "descricao", "favorecido", "processo"],
    anexo: "Edital / Ata (PDF)",
  },
  folha: {
    label: "Folha de Pagamento",
    singular: "lançamento da folha",
    campos: [
      C.favorecido("Nome", ["servidor", "nome do servidor"]),
      { ...CARGO },
      { ...LOTACAO },
      C.data("Competência", ["referencia", "competencia", "mes/ano", "mes referencia", "periodo"]),
      { key: "tipo_folha", label: "Tipo de folha", tipo: "texto", opcoes: ["Vencimentos", "Férias", "13º. Salário - Adiantamento", "13º. Salário", "Rescisão", "Complementar"], aliases: ["tipo", "tipo de folha", "evento", "natureza"] },
      { key: "vinculo", label: "Vínculo", tipo: "texto", opcoes: ["Efetivo", "Comissionado", "Contratado", "Agente político", "Estagiário"], aliases: ["vinculo", "regime", "tipo de vinculo"] },
      C.cpf_cnpj,
      C.valor("valor_bruto", "Proventos", ["proventos", "bruto", "remuneracao bruta", "total proventos", "salario bruto"]),
      C.valor("valor_descontos", "Descontos", ["descontos", "total descontos"]),
      C.valor("valor_liquido", "Líquido", ["liquido", "valor liquido", "salario liquido"]),
      C.observacao,
    ],
    colunas: ["favorecido", "cargo", "lotacao", "data", "tipo_folha", "valor_bruto", "valor_descontos", "valor_liquido"],
    chave: ["favorecido", "cargo", "data", "tipo_folha"],
    valorPrincipal: "valor_bruto",
    busca: ["favorecido", "cargo", "lotacao", "tipo_folha"],
    mesLabel: "Competência",
  },
  diaria: {
    label: "Diárias",
    singular: "diária",
    campos: [
      C.favorecido("Favorecido", ["servidor", "beneficiario"]),
      { ...CARGO },
      { key: "destino", label: "Destino", tipo: "texto", aliases: ["destino", "cidade destino", "local"] },
      C.data("Saída", ["saida", "data saida", "data de saida", "inicio"]),
      { key: "data_fim", label: "Chegada", tipo: "data", aliases: ["chegada", "data chegada", "data de chegada", "retorno", "fim"] },
      C.descricao("Motivo", ["motivo", "motivo do afastamento", "finalidade", "objetivo"]),
      C.valor("valor", "Valor", ["valor", "valor total", "valor pago"]),
      C.numero("Empenho", ["empenho"]),
      C.observacao,
    ],
    colunas: ["favorecido", "destino", "data", "data_fim", "descricao", "valor"],
    chave: ["favorecido", "data", "data_fim", "destino"],
    valorPrincipal: "valor",
    busca: ["favorecido", "destino", "descricao", "cargo"],
  },
  aviso_licitacao: {
    label: "Avisos de Licitações",
    singular: "aviso",
    campos: [
      C.numero("Nº do edital", ["edital", "aviso", "nº edital", "licitacao"]),
      C.modalidade,
      C.descricao("Objeto", ["objeto"]),
      C.data("Data de publicação", ["publicacao", "data publicacao"]),
      { key: "data_inicio", label: "Data da sessão pública", tipo: "data", aliases: ["sessao", "abertura", "data abertura", "data da sessao", "data sessao"] },
      C.valor("valor", "Valor estimado", ["valor", "valor estimado", "estimado"]),
      C.situacao(["Publicado", "Adiado", "Suspenso", "Realizado", "Revogado"]),
      C.processo,
      C.link,
      C.observacao,
    ],
    colunas: ["numero", "modalidade", "descricao", "data", "data_inicio", "situacao"],
    chave: ["numero", "modalidade"],
    valorPrincipal: "valor",
    busca: ["numero", "modalidade", "descricao", "processo"],
    anexo: "Edital (PDF)",
  },
};

export const campoDe = (dataset, key) => DATASETS[dataset]?.campos.find((c) => c.key === key);

export function formatarCampo(dataset, key, valor) {
  const c = campoDe(dataset, key);
  if (valor == null || valor === "") return "—";
  if (c?.tipo === "moeda") return brl(valor);
  if (c?.tipo === "data") return dataBR(valor);
  return String(valor);
}

const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9/º° ]/g, " ").replace(/\s+/g, " ").trim();

export function chaveRegistro(dataset, r) {
  const def = DATASETS[dataset];
  return [dataset, r.exercicio, ...def.chave.map((k) => norm(r[k]))].join("|");
}

// ---------- Leitura de CSV / tabela colada ----------

// Aceita CSV com ; ou , e a tabela copiada do navegador (separada por tabulação).
export function lerTabela(texto) {
  const t = String(texto || "").replace(/^﻿/, "").replace(/\r\n?/g, "\n").trim();
  if (!t) return { cabecalho: [], linhas: [] };
  const primeira = t.split("\n")[0];
  const sep = primeira.includes("\t") ? "\t" : (primeira.split(";").length >= primeira.split(",").length ? ";" : ",");
  const linhas = [];
  let linha = [], campo = "", aspas = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (aspas) {
      if (ch === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (ch === '"') aspas = false;
      else campo += ch;
    } else if (ch === '"' && campo === "") aspas = true;
    else if (ch === sep) { linha.push(campo.trim()); campo = ""; }
    else if (ch === "\n") { linha.push(campo.trim()); linhas.push(linha); linha = []; campo = ""; }
    else campo += ch;
  }
  linha.push(campo.trim());
  linhas.push(linha);
  const uteis = linhas.filter((l) => l.some((c) => c !== ""));
  return { cabecalho: uteis[0] || [], linhas: uteis.slice(1) };
}

// Sugere, para cada campo do conjunto, a coluna da planilha com o nome mais parecido.
export function sugerirMapeamento(dataset, cabecalho) {
  const def = DATASETS[dataset];
  const usados = new Set();
  const mapa = {};
  const cab = cabecalho.map(norm);
  for (const campo of def.campos) {
    const alvos = [norm(campo.label), ...campo.aliases.map(norm)];
    let idx = cab.findIndex((h, i) => !usados.has(i) && alvos.includes(h));
    if (idx < 0) idx = cab.findIndex((h, i) => !usados.has(i) && h && alvos.some((a) => a.length > 3 && (h.startsWith(a) || h.endsWith(a))));
    if (idx >= 0) { mapa[campo.key] = idx; usados.add(idx); }
  }
  return mapa;
}

export function converterLinhas(dataset, linhas, mapa, exercicio) {
  const def = DATASETS[dataset];
  const out = [];
  for (const l of linhas) {
    const r = { tipo: dataset, exercicio: Number(exercicio), publicado: true, origem: "importacao" };
    for (const campo of def.campos) {
      const idx = mapa[campo.key];
      if (idx == null || idx === "") continue;
      const bruto = l[idx];
      if (bruto == null || bruto === "") continue;
      if (campo.tipo === "moeda") { const n = numeroBR(bruto); if (n != null) r[campo.key] = n; }
      else if (campo.tipo === "data") { const d = dataISO(bruto); if (d) r[campo.key] = d; }
      else r[campo.key] = bruto;
    }
    // Ignora linhas de total/rodapé da tabela do portal.
    const temConteudo = def.campos.some((c) => c.tipo !== "moeda" && r[c.key]);
    if (!temConteudo || /^total/i.test(String(r.descricao || r.favorecido || r.numero || ""))) continue;
    if (r.data && !exercicio) r.exercicio = Number(r.data.slice(0, 4));
    // A folha do portal traz proventos e descontos; o líquido é calculado.
    if (dataset === "folha" && r.valor_liquido == null && r.valor_bruto != null) r.valor_liquido = Math.round((r.valor_bruto - (r.valor_descontos || 0)) * 100) / 100;
    r.chave = chaveRegistro(dataset, r);
    out.push(r);
  }
  return out;
}
