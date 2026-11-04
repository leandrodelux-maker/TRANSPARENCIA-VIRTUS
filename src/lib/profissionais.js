// Cruzamento entre o cadastro de Funcionários (escalas, unidades, ponto) e a Folha de Pagamento do FMS
// (sincronizada do portal de Moiporá). A chave é o nome normalizado, já que a folha não traz CPF.

export const normalizarNome = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
  .toUpperCase().replace(/[^A-Z ]/g, " ").replace(/\s+/g, " ").trim();

const REGRAS_SETOR = [
  [/MEDIC(O|A)(?!.*VETERIN)/, "medico"],
  [/TEC.*ENFERM|AUX.*ENFERM/, "tecnico_enfermagem"],
  [/ENFERMEIR/, "enfermagem"],
  [/FARMAC/, "farmacia"],
  [/LABORAT|BIOMEDIC|BIOQUIM/, "laboratorio"],
  [/AGENTE COMUNIT/, "acs"],
  [/ENDEMIA|EPDEMIA|EPIDEMIA|AGENTE DE COMBATE/, "ace"],
  [/ODONT|DENTIST|SAUDE BUCAL|\bASB\b|\bTSB\b/, "saude_bucal"],
  [/MOTORISTA|CONDUTOR/, "motorista"],
  [/VIGIA|VIGILANTE|GUARDA/, "guarda"],
  [/SERVICOS GERAIS|LIMPEZA|GARI|ZELADOR|COPEIR/, "limpeza"],
  [/MANUTEN|ELETRICIST|PEDREIR|ENCANADOR/, "manutencao"],
  [/ADMINISTR|DIGITADOR|TELEFONIST|RECEPCION|SECRETARI|DIRETOR|COORDENADOR|ASSESSOR|CHEFE|GERENTE|ESCRITURARI/, "administrativo"],
];
export const setorDoCargo = (cargo) => {
  const c = normalizarNome(cargo);
  return REGRAS_SETOR.find(([re]) => re.test(c))?.[1] || "outras_areas";
};

export const vinculoDaFolha = (v) => {
  const t = normalizarNome(v);
  if (/ESTAGI/.test(t)) return "estagiario";
  if (/TERCEIR/.test(t)) return "terceirizado";
  if (/CONCURS|EFETIV|ESTATUT/.test(t)) return "efetivo";
  return "contrato";
};

const ehVencimento = (r) => !r.tipo_folha || /venc/i.test(r.tipo_folha);

// "Matrícula 15192 · admissão em 02/04/2025 · 48h semanais"
export function dadosFuncionais(obs) {
  const t = String(obs || "");
  return {
    matricula: t.match(/Matr[ií]cula\s+(\S+)/i)?.[1]?.replace(/[·,;]$/, ""),
    admissao: t.match(/admiss[aã]o em\s+(\d{2}\/\d{2}\/\d{4})/i)?.[1],
    horas: Number(t.match(/(\d+)\s*h\s*semanais/i)?.[1]) || undefined,
  };
}

// Uma entrada por pessoa na competência mais recente da folha (soma de todos os lançamentos do mês).
export function pessoasDaFolha(folha) {
  const competencia = folha.map((r) => r.data).filter(Boolean).sort().pop();
  const mapa = new Map();
  for (const r of folha) {
    if (r.data !== competencia || !r.favorecido) continue;
    const k = normalizarNome(r.favorecido);
    const p = mapa.get(k) || { chave: k, nome: r.favorecido, cargo: r.cargo, lotacao: r.lotacao, vinculo: r.vinculo, bruto: 0, descontos: 0, liquido: 0, tipos: new Set(), base: null };
    p.bruto += Number(r.valor_bruto) || 0;
    p.descontos += Number(r.valor_descontos) || 0;
    p.liquido += Number(r.valor_liquido) || 0;
    if (r.tipo_folha) p.tipos.add(r.tipo_folha);
    if (!p.base || ehVencimento(r)) { p.base = r; p.cargo = r.cargo || p.cargo; p.lotacao = r.lotacao || p.lotacao; p.vinculo = r.vinculo || p.vinculo; }
    mapa.set(k, p);
  }
  for (const p of mapa.values()) {
    Object.assign(p, dadosFuncionais(p.base?.observacao));
    p.ferias = [...p.tipos].some((t) => /f[eé]rias/i.test(t));
  }
  return { competencia, pessoas: mapa };
}

// Junta cadastro e folha: cada profissional diz de onde veio (cadastro, folha ou os dois).
export function cruzarProfissionais(funcionarios, folha) {
  const { competencia, pessoas } = pessoasDaFolha(folha);
  const usados = new Set();
  const lista = funcionarios.map((f) => {
    const k = normalizarNome(f.nome_completo);
    const p = pessoas.get(k);
    if (p) usados.add(k);
    return { id: f.id, chave: k, nome: f.nome_completo, cargo: f.cargo || p?.cargo, setor: f.setor || (p && setorDoCargo(p.cargo)), unidade_id: f.unidade_id,
      vinculo: f.tipo_contrato || (p && vinculoDaFolha(p.vinculo)), vinculoFolha: p?.vinculo, lotacao: p?.lotacao, registro: f.registro_profissional,
      horas: f.carga_horaria_semanal || p?.horas, matricula: f.matricula || p?.matricula, admissao: p?.admissao,
      situacao: f.situacao || (f.ativo === false ? "inativo" : p?.ferias ? "ferias" : "ativo"), cadastro: f, folha: p || null };
  });
  for (const [k, p] of pessoas) {
    if (usados.has(k)) continue;
    lista.push({ id: `folha-${k}`, chave: k, nome: p.nome, cargo: p.cargo, setor: setorDoCargo(p.cargo), unidade_id: null, vinculo: vinculoDaFolha(p.vinculo),
      vinculoFolha: p.vinculo, lotacao: p.lotacao, horas: p.horas, matricula: p.matricula, admissao: p.admissao, situacao: p.ferias ? "ferias" : "ativo", cadastro: null, folha: p });
  }
  return { competencia, lista: lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")) };
}

// O que a sincronização faria no cadastro: novos (só na folha), atualizações (cargo/vínculo/matrícula)
// e cadastros ativos que não aparecem na folha (podem ser terceirizados, por isso não são inativados sozinhos).
export function planoDeSincronizacao(funcionarios, folha) {
  const { competencia, pessoas } = pessoasDaFolha(folha);
  const porNome = new Map(funcionarios.map((f) => [normalizarNome(f.nome_completo), f]));
  const novos = [], atualizar = [], ausentes = [];
  for (const [k, p] of pessoas) {
    const f = porNome.get(k);
    const dados = { cargo: p.cargo, tipo_contrato: vinculoDaFolha(p.vinculo), matricula: p.matricula, lotacao_folha: p.lotacao, folha_competencia: competencia, carga_horaria_semanal: p.horas };
    if (!f) { novos.push({ chave: k, p, dados: { nome_completo: p.nome, setor: setorDoCargo(p.cargo), ativo: true, situacao: "ativo", ...dados } }); continue; }
    const mudancas = Object.entries(dados).filter(([c, v]) => v != null && v !== "" && c !== "folha_competencia" && String(f[c] ?? "") !== String(v))
      .filter(([c]) => c !== "carga_horaria_semanal" || !f.carga_horaria_semanal);
    if (mudancas.length) atualizar.push({ chave: k, f, p, mudancas, dados: { ...Object.fromEntries(mudancas), folha_competencia: competencia } });
  }
  for (const f of funcionarios) {
    if (f.ativo === false || f.situacao === "inativo") continue;
    if (!pessoas.has(normalizarNome(f.nome_completo)) && f.tipo_contrato !== "terceirizado" && f.tipo_contrato !== "estagiario") ausentes.push(f);
  }
  return { competencia, novos, atualizar, ausentes };
}
