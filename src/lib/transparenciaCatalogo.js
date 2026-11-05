import { Wallet, Gavel, HeartPulse, Users, UsersRound, Library } from "lucide-react";

// Catálogo único do Portal da Transparência do Fundo Municipal de Saúde (FMS).
// Mesmo modelo do portal legislativo (legis-luxe): temas com cor, itens em linguagem do cidadão.
// Alimenta o menu de temas, a busca, a página inicial, as páginas de item e o painel admin.
//
// tipo:
//   "dados"      registros do FMS (entidade TransparenciaFMS), campo `dataset` = tipo do registro
//   "documentos" publicações (entidade PublicacaoSaude), filtradas pelo slug do item
//   "modulo"     página que já existe no portal e é alimentada por outro módulo (campo `tab`)
//   "rota"       outra página do site (campo `to`), ex.: Ponto Eletrônico
//   "pagina"     página própria do portal (ex.: a página do Conselho de Saúde)
// legado: documentos antigos da entidade DocumentoPublico que também aparecem no item ({ categoria, subcategoria }).
// derivado: o item é calculado a partir de outro conjunto (ex.: servidores e férias saem da folha).
// portal: caminho da página equivalente no portal oficial de Moiporá (NucleoGov).
// externo: link de outro órgão exibido em destaque (ex.: regulação estadual).

export const PORTAL_PADRAO = "https://acessoainformacao.moipora.go.gov.br";

const T = "cidadao/transparencia/";
const I = "cidadao/informacao/";
const O = "cidadao/outras_informacoes/";
const FOLHA_PORTAL = T + "servidores_sgp";

export const TEMAS = [
  {
    id: "receitas-e-despesas",
    menu: "Receitas e Despesas",
    label: "Receitas e Despesas do FMS",
    short: "Dinheiro da saúde",
    desc: "Quanto o Fundo Municipal de Saúde recebe, quanto gasta e com quem.",
    icon: Wallet,
    color: "#D9534F",
    items: [
      { slug: "receitas", tipo: "dados", dataset: "receita", label: "Receitas do FMS", desc: "Repasses do SUS (União e Estado), recursos próprios e demais receitas, previstas e arrecadadas.", portal: T + "receitas_sgp", lei: "LC 131/2009 · LC 141/2012", keywords: "arrecadação repasse sus fundo a fundo pab mac", popular: true },
      { slug: "despesas", tipo: "dados", dataset: "despesa", label: "Despesas do FMS", desc: "Cada empenho da saúde: favorecido, data, descrição e valores empenhados, liquidados e pagos.", portal: T + "despesas_sgp", lei: "LC 131/2009 · Lei 4.320/64", keywords: "gastos empenho liquidação pagamento fornecedor credor", popular: true },
    ],
  },
  {
    id: "licitacoes-e-contratos",
    menu: "Licitações e Contratos",
    label: "Licitações e Contratos",
    short: "Compras da saúde",
    desc: "Como a saúde compra e contrata: avisos, licitações e contratos firmados.",
    icon: Gavel,
    color: "#9A5B2E",
    items: [
      { slug: "avisos-licitacao", tipo: "dados", dataset: "aviso_licitacao", label: "Avisos de Licitações", desc: "Licitações publicadas e a data da sessão pública, com o edital para download.", portal: I + "licitacoes_sgp", lei: "Lei 14.133/2021, art. 54", keywords: "edital aviso pregão sessão abertura", popular: true },
      { slug: "licitacoes", tipo: "dados", dataset: "licitacao", label: "Licitações", desc: "Procedimentos licitatórios do FMS: modalidade, objeto, valor estimado, situação e vencedor.", portal: I + "licitacoes_sgp", lei: "Lei 14.133/2021", keywords: "pregão concorrência dispensa compra homologação vencedor", popular: true },
      { slug: "contratos", tipo: "dados", dataset: "contrato", label: "Contratos", desc: "Contratos firmados pelo FMS: contratado, objeto, valor e vigência.", portal: I + "contratos_sgp", lei: "Lei 14.133/2021, art. 94", keywords: "contrato aditivo vigência fornecedor empresa", popular: true },
    ],
  },
  {
    id: "servidores",
    menu: "Servidores",
    label: "Servidores da Saúde",
    short: "Pessoal do FMS",
    desc: "Quem trabalha na saúde, quanto recebe, diárias, escalas e o ponto ao vivo.",
    icon: Users,
    color: "#1C93CF",
    items: [
      { slug: "servidores", tipo: "dados", dataset: "folha", derivado: "servidores", label: "Servidores", desc: "Relação nominal de servidores do FMS, com cargo, lotação e vínculo.", portal: FOLHA_PORTAL, lei: "Lei 12.527/2011, art. 8º", keywords: "funcionários cargo lotação vínculo quem trabalha", popular: true },
      { slug: "folha", tipo: "dados", dataset: "folha", label: "Folha de Pagamento", desc: "Remuneração mensal de cada servidor: proventos e descontos.", portal: FOLHA_PORTAL, lei: "LC 131/2009 · STF ARE 652.777", keywords: "salário quanto ganha remuneração holerite contracheque", popular: true },
      { slug: "estrutura-remuneracao", tipo: "documentos", label: "Estrutura de Remuneração", desc: "Tabela de cargos, vagas e salários previstos em lei.", portal: T + "padraoremuneratorio", keywords: "tabela salarial cargos vagas padrão remuneratório plano de carreira" },
      { slug: "diarias", tipo: "dados", dataset: "diaria", label: "Diárias", desc: "Diárias pagas: servidor, destino, motivo e valor. A tabela de valores fica nos documentos da página.", portal: T + "diarias_sgp", lei: "Lei 12.527/2011", keywords: "viagem passagem deslocamento tabela de valores", popular: true },
      { slug: "terceirizados", tipo: "documentos", label: "Terceirizados", desc: "Profissionais terceirizados que prestam serviço à saúde.", portal: O + "lista_terceirizados", keywords: "terceirizado empresa prestador" },
      { slug: "estagiarios", tipo: "documentos", label: "Estagiários", desc: "Relação de estagiários da Secretaria de Saúde.", portal: O + "lista_estagiarios", keywords: "estágio estagiário" },
      { slug: "servidores-licenca", tipo: "documentos", label: "Servidores de Licença", desc: "Servidores afastados por licença.", keywords: "afastado licença afastamento" },
      { slug: "servidores-ferias", tipo: "dados", dataset: "folha", derivado: "ferias", label: "Servidores de Férias", desc: "Servidores em gozo de férias, conforme a folha de pagamento.", portal: FOLHA_PORTAL, keywords: "férias descanso" },
      { slug: "cedidos-outros-orgaos", tipo: "documentos", label: "Servidores Cedidos a Outros Órgãos", desc: "Servidores à disposição de outros municípios ou órgãos.", keywords: "cedido disposição cessão" },
      { slug: "cedidos-ao-municipio", tipo: "documentos", label: "Servidores Cedidos ao Município", desc: "Servidores de outros órgãos trabalhando na saúde do município.", keywords: "cedido recebido cessão" },
      { slug: "escalas-plantoes", tipo: "modulo", tab: "escalas", label: "Escalas e Plantões", desc: "Quem está escalado em cada unidade, por dia e turno.", lei: "Lei 12.527/2011", keywords: "escala plantão médico enfermeiro hoje", popular: true },
      { slug: "ponto-eletronico", tipo: "rota", to: "/PontoEletronico", label: "Ponto Eletrônico ao vivo", desc: "Registros de entrada e saída dos servidores, atualizados em tempo real.", keywords: "ponto frequência presença jornada ao vivo registro" },
    ],
  },
  {
    id: "saude",
    menu: "Saúde",
    label: "Saúde",
    short: "Planejamento e serviços",
    desc: "Planos, relatórios de gestão, medicamentos, escalas e regulação.",
    icon: HeartPulse,
    color: "#1C7FC4",
    items: [
      { slug: "plano-municipal-saude", tipo: "documentos", legado: [{ categoria: "planos" }], label: "Plano Municipal de Saúde", desc: "Plano quadrienal com as diretrizes, objetivos e metas da saúde no município.", portal: O + "plano_municipal_saude", lei: "LC 141/2012 · Portaria 2.135/2013", keywords: "pms plano quadrienal metas diretrizes", popular: true },
      { slug: "programacao-anual-saude", tipo: "documentos", label: "Programação Anual da Saúde", desc: "PAS: ações e metas do ano para cumprir o Plano Municipal de Saúde.", portal: O + "programacao_anual_saude", lei: "LC 141/2012", keywords: "pas programação anual metas" },
      { slug: "relatorio-gestao-saude", tipo: "documentos", label: "Relatório de Gestão da Saúde", desc: "RAG e RDQA: resultados alcançados, recursos aplicados e prestação de contas.", portal: O + "relatoriosanualdegestao", lei: "LC 141/2012, art. 36", keywords: "rag rdqa relatório quadrimestral prestação de contas audiência pública" },
      { slug: "servicos-saude-escalas", tipo: "modulo", tab: "escalas", label: "Serviços de Saúde (Escalas)", desc: "Escalas dos profissionais e plantões das unidades de saúde.", portal: O + "escalasmedicas", lei: "Lei 12.527/2011", keywords: "escala plantão médico enfermeiro horário" },
      { slug: "medicamentos-sus", tipo: "documentos", manual: true, label: "Lista de Medicamentos SUS", desc: "Relação Municipal de Medicamentos Essenciais (REMUME) disponíveis no SUS.", portal: O + "medicamentos_sus", lei: "Lei 14.654/2023", keywords: "remume rename remédio farmácia básica", moduloRelacionado: { tab: "medicamentos", label: "Consultar o estoque da Farmácia Básica" } },
      { slug: "medicamentos-alto-custo", tipo: "documentos", manual: true, label: "Medicamentos de Alto Custo", desc: "Componente Especializado: medicamentos, documentos exigidos e como solicitar.", portal: O + "medicamentos_altocusto", keywords: "alto custo ceaf especializado juarez barbosa" },
      { slug: "estoque-farmacias", tipo: "modulo", tab: "medicamentos", label: "Estoques de Medicamentos das Farmácias Públicas", desc: "Estoque atualizado da Farmácia Básica, em tempo real.", portal: O + "estoque_medicamentos_farmacias", lei: "Lei 14.654/2023", keywords: "estoque remédio disponível farmácia", popular: true },
      { slug: "regulacao-municipal", tipo: "documentos", label: "Lista de Espera da Regulação Municipal", desc: "Moiporá não tem fila própria: consultas, exames e cirurgias são regulados pelo Estado de Goiás.", portal: O + "lista_espera_regulacoes", keywords: "fila espera regulação consulta exame cirurgia", popular: true,
        aviso: {
          titulo: "Moiporá não tem lista de espera municipal",
          texto: "O município não mantém fila própria de regulação. Todas as solicitações de consultas especializadas, exames e cirurgias são encaminhadas à Regulação Estadual, feita pela Secretaria de Estado da Saúde de Goiás (SES-GO).",
          passos: [
            ["Atendimento na UBS", "O médico da unidade avalia e pede a consulta, o exame ou a cirurgia."],
            ["Envio ao Estado", "A Secretaria de Saúde insere o pedido no sistema de regulação da SES-GO."],
            ["Acompanhe a fila", "A posição e o andamento ficam no painel de regulação do Estado."],
          ],
          destino: "regulacao-estadual",
        } },
      { slug: "regulacao-estadual", tipo: "documentos", label: "Lista de Espera da Regulação Estadual", desc: "Fila de espera dos procedimentos regulados pelo Estado de Goiás.", externo: { label: "Painel de regulação da SES-GO", url: "https://indicadores.saude.go.gov.br/public/transparencia_regulacao.html" }, keywords: "fila estadual ses goiás regulação" },
    ],
  },
  {
    id: "conselho-saude",
    menu: "Conselho de Saúde",
    label: "Conselho Municipal de Saúde",
    short: "Controle social",
    desc: "Composição, atas, resoluções, pareceres e relatórios do Conselho de Saúde.",
    icon: UsersRound,
    color: "#6D4BC3",
    items: [
      { slug: "conselho", tipo: "pagina", label: "Conselho de Saúde", desc: "Composição, segmentos representados, próxima reunião e contatos do Conselho.", portal: O + "conselhos", lei: "Lei 8.142/1990", keywords: "conselheiros composição membros controle social reunião" },
      { slug: "atas-conselho", tipo: "documentos", legado: [{ categoria: "conselho", subcategoria: "atas" }], label: "Atas do Conselho de Saúde", curto: "Atas", desc: "Registros das reuniões ordinárias e extraordinárias.", portal: O + "atas_conselhos", keywords: "ata reunião conselho" },
      { slug: "resolucoes-conselho", tipo: "documentos", legado: [{ categoria: "conselho", subcategoria: "resolucoes" }], label: "Resoluções do Conselho de Saúde", curto: "Resoluções", desc: "Deliberações aprovadas pelo plenário do Conselho.", portal: O + "resolucoes_conselhos_saude", keywords: "resolução deliberação aprovação" },
      { slug: "pareceres-conselho", tipo: "documentos", label: "Pareceres do Conselho de Saúde", curto: "Pareceres", desc: "Pareceres sobre planos, relatórios de gestão e prestação de contas.", portal: O + "pareceres_conselhos_saude", keywords: "parecer análise prestação de contas rag" },
      { slug: "relatorios-conselho", tipo: "documentos", label: "Relatórios do Conselho de Saúde", curto: "Relatórios", desc: "Relatórios de atividades e de fiscalização do Conselho.", portal: O + "relatorios_conselhos_saude", keywords: "relatório atividades fiscalização" },
      { slug: "convocacoes-conselho", tipo: "documentos", legado: [{ categoria: "conselho", subcategoria: "convocacoes" }], label: "Convocações e Pautas do Conselho", curto: "Convocações e pautas", desc: "Editais de convocação e pautas das próximas reuniões.", keywords: "convocação pauta edital reunião" },
      { slug: "regimento-conselho", tipo: "documentos", legado: [{ categoria: "conselho", subcategoria: "regimento" }], label: "Regimento e Leis do Conselho", curto: "Regimento e leis", desc: "Lei de criação, regimento interno e alterações.", keywords: "regimento lei criação estatuto" },
      { slug: "conferencias-saude", tipo: "documentos", legado: [{ categoria: "conselho", subcategoria: "conferencias" }, { categoria: "conselho", subcategoria: "outros" }], label: "Conferências de Saúde", curto: "Conferências", desc: "Conferências municipais de saúde: convocação, propostas aprovadas e relatório final.", keywords: "conferência propostas delegados" },
    ],
  },
  {
    id: "documentos",
    menu: "Documentos",
    label: "Documentos e Normas da Saúde",
    short: "Biblioteca da saúde",
    desc: "Leis, portarias, POPs, normas e protocolos, projetos e laudos publicados pela Secretaria Municipal de Saúde.",
    icon: Library,
    color: "#0E8A6A",
    items: [
      { slug: "leis-saude", tipo: "documentos", label: "Leis e Decretos", curto: "Leis", desc: "Leis municipais e decretos que organizam a saúde do município.", lei: "Lei 12.527/2011, art. 8º", keywords: "lei decreto legislação municipal" },
      { slug: "pops", tipo: "documentos", label: "POPs · Procedimentos Operacionais Padrão", curto: "POPs", desc: "Como cada serviço é feito, passo a passo: vacinação, curativos, esterilização, acolhimento e mais.", keywords: "pop procedimento operacional padrão protocolo rotina" },
      { slug: "portarias", tipo: "documentos", legado: [{ categoria: "portarias" }], label: "Portarias", curto: "Portarias", desc: "Portarias da Secretaria Municipal de Saúde: nomeações, designações, regulamentações e atos administrativos.", keywords: "portaria ato administrativo nomeação designação secretaria" },
      { slug: "normas", tipo: "documentos", legado: [{ categoria: "normas" }], label: "Normas e Protocolos", curto: "Normas e protocolos", desc: "Normas técnicas, notas técnicas e protocolos clínicos adotados na rede municipal.", keywords: "norma protocolo técnica nota técnica resolução fluxo clínico" },
      { slug: "projetos", tipo: "documentos", projeto: true, legado: [{ categoria: "projetos" }], label: "Projetos e Programas", curto: "Projetos", desc: "Projetos, programas e propostas de investimento da saúde, com objetivos e resultados.", keywords: "projeto programa proposta convênio investimento" },
      { slug: "laudos", tipo: "documentos", label: "Laudos e Relatórios Técnicos", curto: "Laudos", desc: "Laudos técnicos, vistorias, análises da qualidade da água, AVCB e relatórios de inspeção das unidades.", keywords: "laudo vistoria análise água avcb inspeção relatório técnico" },
    ],
  },
];

export const TODOS_ITENS = TEMAS.flatMap((tema) => tema.items.map((item) => ({ ...item, tema })));

export const findItem = (slug) => TODOS_ITENS.find((i) => i.slug === slug);
export const findTema = (id) => TEMAS.find((t) => t.id === id);
export const portalUrl = (item, base = PORTAL_PADRAO) => (item?.portal ? `${base.replace(/\/$/, "")}/${item.portal}` : undefined);

const normalizar = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Busca por todas as palavras digitadas no título, descrição, palavras-chave e tema.
export function buscarItens(termo, limite = 8) {
  const palavras = normalizar(termo).split(/\s+/).filter((p) => p.length > 1);
  if (!palavras.length) return [];
  return TODOS_ITENS
    .map((item) => {
      const titulo = normalizar(item.label);
      const resto = normalizar(`${item.desc} ${item.keywords || ""} ${item.tema.label}`);
      if (!palavras.every((p) => titulo.includes(p) || resto.includes(p))) return null;
      return { item, pontos: palavras.reduce((s, p) => s + (titulo.includes(p) ? 3 : 1), 0) + (item.popular ? 1 : 0) };
    })
    .filter(Boolean)
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, limite)
    .map((x) => x.item);
}

// Atalhos em linguagem do cidadão para a página inicial.
export const PERGUNTAS_CIDADAO = [
  { pergunta: "Quanto a saúde recebeu este ano?", slug: "receitas" },
  { pergunta: "Com o que a saúde está gastando?", slug: "despesas" },
  { pergunta: "Quais licitações vão acontecer?", slug: "avisos-licitacao" },
  { pergunta: "Quais empresas têm contrato com a saúde?", slug: "contratos" },
  { pergunta: "Tem o remédio que eu preciso?", slug: "estoque-farmacias" },
  { pergunta: "Em que posição estou na fila?", slug: "regulacao-estadual" },
  { pergunta: "Quanto ganha um servidor da saúde?", slug: "folha" },
  { pergunta: "Quem está de plantão hoje?", slug: "escalas-plantoes" },
];
