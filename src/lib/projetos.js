// Etapas e situação dos projetos e programas, e os anexos de uma publicação (PublicacaoSaude.anexos).

export const ETAPAS = ["Proposta", "Aprovação", "Execução", "Prestação de contas", "Resultados"];

export const SITUACOES_PROJETO = {
  em_elaboracao: { rotulo: "Em elaboração", cor: "#64748B", fundo: "bg-slate-100 text-slate-700" },
  aprovado: { rotulo: "Aprovado", cor: "#0EA5E9", fundo: "bg-sky-50 text-sky-700" },
  em_execucao: { rotulo: "Em execução", cor: "#F59E0B", fundo: "bg-amber-50 text-amber-800" },
  concluido: { rotulo: "Concluído", cor: "#10B981", fundo: "bg-emerald-50 text-emerald-700" },
  suspenso: { rotulo: "Suspenso", cor: "#E11D48", fundo: "bg-rose-50 text-rose-700" },
};

export const extensaoDe = (a) => (String(a?.arquivo_nome || a?.arquivo_url || "").match(/\.([a-z0-9]{2,5})(\?|$)/i)?.[1] || "").toUpperCase();

// Todos os arquivos da publicação: o principal (quando há) e os anexos, cada um com uma chave estável.
export function arquivosDe(doc) {
  if (!doc) return [];
  const principal = doc.arquivo_url || doc.link
    ? [{ chave: "principal", titulo: "Documento principal", etapa: "", arquivo_url: doc.arquivo_url, arquivo_nome: doc.arquivo_nome, link: doc.link, data: doc.data_publicacao, principal: true }]
    : [];
  return [...principal, ...(doc.anexos || []).filter((a) => a?.arquivo_url || a?.link).map((a, i) => ({ ...a, chave: `anexo-${i}` }))];
}

// Anexos agrupados por etapa, na ordem das etapas conhecidas e depois as outras.
export function porEtapa(arquivos) {
  const m = new Map();
  arquivos.forEach((a) => { const e = a.principal ? "Documento principal" : a.etapa || "Outros documentos"; m.set(e, [...(m.get(e) || []), a]); });
  const ordem = ["Documento principal", ...ETAPAS];
  return [...m.entries()].sort(([a], [b]) => (ordem.indexOf(a) === -1 ? 99 : ordem.indexOf(a)) - (ordem.indexOf(b) === -1 ? 99 : ordem.indexOf(b)));
}

// Etapas padrão já com algum documento: para a linha do tempo do projeto.
export const etapasConcluidas = (doc) => new Set((doc?.anexos || []).map((a) => a.etapa).filter(Boolean));
