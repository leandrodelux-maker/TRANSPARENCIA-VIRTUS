import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pill, TrendingDown, AlertCircle, Package, Search, CheckCircle2, AlertTriangle, XCircle, Clock, Info, ArrowDownUp, ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SectionHeader, EmptyState, FilterChip, TableCard } from "./portal-ui";
import ExportarMedicamentosPDF from "./ExportarMedicamentosPDF";

const tipoLabels = {
  entrada: "Entrada",
  saida: "Saída",
  dispensacao: "Dispensação",
  ajuste: "Ajuste",
};

const tipoCores = {
  entrada: "bg-green-100 text-green-800",
  saida: "bg-red-100 text-red-800",
  dispensacao: "bg-blue-100 text-blue-800",
  ajuste: "bg-gray-100 text-gray-700",
};

const formaLabels = {
  comprimido: "Comprimido",
  capsula: "Cápsula",
  xarope: "Xarope",
  solucao: "Solução",
  pomada: "Pomada",
  creme: "Creme",
  injetavel: "Injetável",
  supositorio: "Supositório",
};

// Status com ícone + texto (acessibilidade, não só cor)
const getStatusInfo = (med) => {
  const isZero = med.estoque_atual === 0;
  const isLow = !isZero && med.estoque_atual <= (med.estoque_minimo || 0);
  if (isZero) return {
    key: "indisponivel",
    label: "Indisponível",
    Icon: XCircle,
    badge: "bg-red-100 text-red-800 border-red-200",
    row: "bg-red-50/30",
  };
  if (isLow) return {
    key: "baixo",
    label: "Estoque baixo",
    Icon: AlertTriangle,
    badge: "bg-orange-100 text-orange-800 border-orange-200",
    row: "bg-orange-50/30",
  };
  return {
    key: "disponivel",
    label: "Disponível",
    Icon: CheckCircle2,
    badge: "bg-green-100 text-green-800 border-green-200",
    row: "",
  };
};

const ITENS_POR_PAGINA = 12;

export default function MedicamentosPublicos() {
  const [filtroEstoque, setFiltroEstoque] = useState("todos");
  const [termoPesquisa, setTermoPesquisa] = useState("");
  const [abaAtiva, setAbaAtiva] = useState("estoque");
  const [pagina, setPagina] = useState(0);

  const { data: medicamentos = [], isLoading } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }, "nome"),
  });

  const { data: movimentacoes = [], isLoading: loadingMov } = useQuery({
    queryKey: ["movimentacoes"],
    queryFn: () => base44.entities.MovimentacaoMedicamento.list("-data_movimentacao", 200),
    enabled: abaAtiva === "movimentacoes",
  });

  const medicamentoMap = useMemo(() => {
    const map = new Map();
    medicamentos.forEach(m => map.set(m.id, m.nome));
    return map;
  }, [medicamentos]);

  // Indicadores (mesma lógica existente)
  const estatisticas = useMemo(() => {
    const total = medicamentos.length;
    const zerado = medicamentos.filter(m => m.estoque_atual === 0).length;
    const baixo = medicamentos.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)).length;
    const disponiveis = total - zerado - baixo;
    return { total, disponiveis, baixo, zerado };
  }, [medicamentos]);

  // Última atualização
  const ultimaAtualizacao = useMemo(() => {
    const datas = medicamentos.map(m => m.updated_date || m.created_date).filter(Boolean).map(d => new Date(d)).filter(d => !isNaN(d));
    if (datas.length === 0) return null;
    return new Date(Math.max(...datas.map(d => d.getTime())));
  }, [medicamentos]);

  // Filtragem
  const medicamentosFiltrados = useMemo(() => {
    let filtrados = medicamentos;
    if (filtroEstoque === "zerado") filtrados = filtrados.filter(m => m.estoque_atual === 0);
    else if (filtroEstoque === "baixo") filtrados = filtrados.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0));
    else if (filtroEstoque === "disponivel") filtrados = filtrados.filter(m => m.estoque_atual > (m.estoque_minimo || 0));

    if (termoPesquisa.trim()) {
      const termo = termoPesquisa.toLowerCase();
      filtrados = filtrados.filter(m =>
        m.nome?.toLowerCase().includes(termo) ||
        m.principio_ativo?.toLowerCase().includes(termo)
      );
    }
    return filtrados;
  }, [medicamentos, filtroEstoque, termoPesquisa]);

  // Ordenar: zerados e baixos primeiro
  const medicamentosOrdenados = useMemo(() => {
    return [...medicamentosFiltrados].sort((a, b) => {
      const sa = getStatusInfo(a);
      const sb = getStatusInfo(b);
      const prioridade = { indisponivel: 0, baixo: 1, disponivel: 2 };
      if (prioridade[sa.key] !== prioridade[sb.key]) return prioridade[sa.key] - prioridade[sb.key];
      return (a.nome || "").localeCompare(b.nome || "");
    });
  }, [medicamentosFiltrados]);

  const getMedicamentoNome = (id) => medicamentoMap.get(id) || "N/A";

  // Paginação
  const totalPaginas = Math.ceil(medicamentosOrdenados.length / ITENS_POR_PAGINA);
  const inicio = pagina * ITENS_POR_PAGINA;
  const medicamentosPagina = medicamentosOrdenados.slice(inicio, inicio + ITENS_POR_PAGINA);

  const resetPagina = () => setPagina(0);

  if (isLoading) {
    return (
      <div>
        <SectionHeader icon={Pill} title="Medicamentos da Farmácia Básica" subtitle="Carregando..." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-16 w-full mb-4 rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Pill}
        title="Medicamentos da Farmácia Básica"
        subtitle="Consulte a disponibilidade dos medicamentos fornecidos pela rede municipal de saúde."
      />

      {/* Indicadores grandes */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
          <div className="p-2.5 sm:p-3 rounded-xl bg-blue-50 text-blue-600 flex-shrink-0"><Package className="w-6 h-6 sm:w-7 sm:h-7" /></div>
          <div className="min-w-0"><p className="text-xs sm:text-sm text-gray-500 truncate">Total de medicamentos</p><p className="text-2xl sm:text-3xl font-bold text-gray-900">{estatisticas.total}</p></div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
          <div className="p-2.5 sm:p-3 rounded-xl bg-green-50 text-green-600 flex-shrink-0"><CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7" /></div>
          <div className="min-w-0"><p className="text-xs sm:text-sm text-gray-500 truncate">Disponíveis</p><p className="text-2xl sm:text-3xl font-bold text-green-700">{estatisticas.disponiveis}</p></div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
          <div className="p-2.5 sm:p-3 rounded-xl bg-orange-50 text-orange-600 flex-shrink-0"><TrendingDown className="w-6 h-6 sm:w-7 sm:h-7" /></div>
          <div className="min-w-0"><p className="text-xs sm:text-sm text-gray-500 truncate">Estoque baixo</p><p className="text-2xl sm:text-3xl font-bold text-orange-700">{estatisticas.baixo}</p></div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
          <div className="p-2.5 sm:p-3 rounded-xl bg-red-50 text-red-600 flex-shrink-0"><AlertCircle className="w-6 h-6 sm:w-7 sm:h-7" /></div>
          <div className="min-w-0"><p className="text-xs sm:text-sm text-gray-500 truncate">Estoque zerado</p><p className="text-2xl sm:text-3xl font-bold text-red-700">{estatisticas.zerado}</p></div>
        </div>
      </div>

      {/* Última atualização */}
      {ultimaAtualizacao && (
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-gray-400 mb-6">
          <Clock className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Dados atualizados em:</span>
          <span className="font-medium text-gray-600">
            {format(ultimaAtualizacao, "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
          </span>
        </div>
      )}

      {/* Busca em destaque */}
      <div className="relative mb-6 max-w-2xl mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
        <Input
          placeholder="Digite o nome do medicamento..."
          value={termoPesquisa}
          onChange={(e) => { setTermoPesquisa(e.target.value); setPagina(0); }}
          className="pl-13 h-14 text-base rounded-2xl shadow-sm border-gray-200"
          style={{ paddingLeft: "3.25rem" }}
        />
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <FilterChip active={filtroEstoque === "todos"} onClick={() => { setFiltroEstoque("todos"); resetPagina(); }}>Todos ({estatisticas.total})</FilterChip>
        <FilterChip active={filtroEstoque === "disponivel"} onClick={() => { setFiltroEstoque("disponivel"); resetPagina(); }}>
          <CheckCircle2 className="w-3.5 h-3.5 inline mr-1 text-green-600" />Disponível ({estatisticas.disponiveis})
        </FilterChip>
        <FilterChip active={filtroEstoque === "baixo"} onClick={() => { setFiltroEstoque("baixo"); resetPagina(); }}>
          <AlertTriangle className="w-3.5 h-3.5 inline mr-1 text-orange-600" />Estoque baixo ({estatisticas.baixo})
        </FilterChip>
          <FilterChip active={filtroEstoque === "zerado"} onClick={() => { setFiltroEstoque("zerado"); resetPagina(); }}>
            <XCircle className="w-3.5 h-3.5 inline mr-1 text-red-600" />Zerado ({estatisticas.zerado})
          </FilterChip>
        </div>
        <ExportarMedicamentosPDF medicamentos={medicamentosOrdenados} />
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 bg-gray-50 rounded-xl text-xs text-gray-500 mb-4">
        <span className="font-medium text-gray-600">Legenda:</span>
        <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-600" /><b>Disponível</b> = medicamento disponível para dispensação</span>
        <span className="flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-orange-600" /><b>Estoque baixo</b> = quantidade próxima ao limite mínimo</span>
        <span className="flex items-center gap-1.5"><XCircle className="w-4 h-4 text-red-600" /><b>Indisponível</b> = estoque zerado no momento</span>
      </div>

      <Tabs value={abaAtiva} onValueChange={setAbaAtiva}>
        <TabsList className="mb-4">
          <TabsTrigger value="estoque">Estoque Atual ({medicamentosOrdenados.length})</TabsTrigger>
          <TabsTrigger value="movimentacoes">Histórico de Movimentações</TabsTrigger>
        </TabsList>

        <TabsContent value="estoque">
          {medicamentosOrdenados.length === 0 ? (
            <EmptyState icon={Pill} title="Nenhum medicamento encontrado" subtitle="Tente ajustar a busca ou os filtros" />
          ) : (
            <>
              {/* Desktop: tabela */}
              <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50 hover:bg-gray-50">
                        <TableHead className="font-semibold">Medicamento</TableHead>
                        <TableHead className="font-semibold">Apresentação</TableHead>
                        <TableHead className="font-semibold">Concentração</TableHead>
                        <TableHead className="font-semibold">Unidade</TableHead>
                        <TableHead className="font-semibold">Disponibilidade</TableHead>
                        <TableHead className="font-semibold">Qtd. disponível</TableHead>
                        <TableHead className="font-semibold">Última atualização</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {medicamentosPagina.map((med) => {
                        const status = getStatusInfo(med);
                        return (
                          <TableRow key={med.id} className={status.row}>
                            <TableCell>
                              <div className="font-medium text-gray-900">{med.nome}</div>
                              {med.principio_ativo && <div className="text-xs text-gray-400 mt-0.5">{med.principio_ativo}</div>}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">{formaLabels[med.forma_farmaceutica] || med.forma_farmaceutica || "—"}</TableCell>
                            <TableCell className="text-sm text-gray-600">{med.dosagem || "—"}</TableCell>
                            <TableCell className="text-sm text-gray-600">{med.unidade_medida || "—"}</TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${status.badge}`}>
                                <status.Icon className="w-3.5 h-3.5" />{status.label}
                              </span>
                            </TableCell>
                            <TableCell className="font-semibold text-gray-800">{med.estoque_atual} <span className="text-xs font-normal text-gray-400">{med.unidade_medida}</span></TableCell>
                            <TableCell className="text-xs text-gray-500 whitespace-nowrap">
                              {med.updated_date ? format(new Date(med.updated_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : "—"}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Mobile: cards */}
              <div className="md:hidden space-y-3">
                {medicamentosPagina.map((med) => {
                  const status = getStatusInfo(med);
                  return (
                    <div key={med.id} className={`rounded-2xl border border-gray-100 shadow-sm p-4 ${status.row}`}>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900 leading-tight">{med.nome}</h3>
                          {med.principio_ativo && <p className="text-xs text-gray-400 mt-0.5">{med.principio_ativo}</p>}
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border flex-shrink-0 ${status.badge}`}>
                          <status.Icon className="w-3.5 h-3.5" />{status.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                        {med.dosagem && <div><span className="text-gray-400 text-xs block">Concentração</span><span className="text-gray-700">{med.dosagem}</span></div>}
                        {med.forma_farmaceutica && <div><span className="text-gray-400 text-xs block">Apresentação</span><span className="text-gray-700">{formaLabels[med.forma_farmaceutica] || med.forma_farmaceutica}</span></div>}
                        <div><span className="text-gray-400 text-xs block">Quantidade</span><span className="font-semibold text-gray-800">{med.estoque_atual} {med.unidade_medida}</span></div>
                        {med.updated_date && <div><span className="text-gray-400 text-xs block">Atualizado em</span><span className="text-gray-600 text-xs">{format(new Date(med.updated_date), "dd/MM/yyyy", { locale: ptBR })}</span></div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Paginação */}
              {totalPaginas > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    onClick={() => setPagina(p => Math.max(0, p - 1))}
                    disabled={pagina === 0}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Página anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-sm text-gray-600 px-2">
                    Página <span className="font-semibold text-gray-900">{pagina + 1}</span> de <span className="font-semibold text-gray-900">{totalPaginas}</span>
                  </span>
                  <button
                    onClick={() => setPagina(p => Math.min(totalPaginas - 1, p + 1))}
                    disabled={pagina >= totalPaginas - 1}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Próxima página"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="movimentacoes">
          <div className="hidden md:block">
            <TableCard title="Últimas 200 Movimentações">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Medicamento</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Quantidade</TableHead>
                    <TableHead>Atendimentos</TableHead>
                    <TableHead>Fornecedor/NF</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movimentacoes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500 py-8">Nenhuma movimentação registrada</TableCell>
                    </TableRow>
                  ) : (
                    movimentacoes.map((mov) => (
                      <TableRow key={mov.id}>
                        <TableCell className="whitespace-nowrap">{format(new Date(mov.data_movimentacao), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                        <TableCell className="text-sm font-medium">{getMedicamentoNome(mov.medicamento_id)}</TableCell>
                        <TableCell>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${tipoCores[mov.tipo_movimentacao] || tipoCores.ajuste}`}>
                            {tipoLabels[mov.tipo_movimentacao] || mov.tipo_movimentacao}
                          </span>
                        </TableCell>
                        <TableCell className="font-medium">{mov.quantidade}</TableCell>
                        <TableCell>{mov.numero_atendimentos ? <span className="text-blue-600 font-medium">{mov.numero_atendimentos} pacientes</span> : "—"}</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {mov.fornecedor && <div>{mov.fornecedor}</div>}
                          {mov.nota_fiscal && <div className="text-xs text-gray-400">NF: {mov.nota_fiscal}</div>}
                          {!mov.fornecedor && !mov.nota_fiscal && "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableCard>
          </div>
          <div className="md:hidden space-y-3">
            {movimentacoes.length === 0 ? (
              <div className="text-center text-gray-500 py-8 bg-white rounded-2xl border border-gray-100">Nenhuma movimentação registrada</div>
            ) : (
              movimentacoes.map((mov) => (
                <div key={mov.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-gray-900 text-sm leading-tight">{getMedicamentoNome(mov.medicamento_id)}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">{format(new Date(mov.data_movimentacao), "dd/MM/yyyy", { locale: ptBR })}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border flex-shrink-0 ${tipoCores[mov.tipo_movimentacao] || tipoCores.ajuste}`}>
                      {tipoLabels[mov.tipo_movimentacao] || mov.tipo_movimentacao}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm pt-2 border-t border-gray-50">
                    <span className="text-gray-500">Qtd: <b className="text-gray-800">{mov.quantidade}</b></span>
                    {mov.numero_atendimentos ? <span className="text-blue-600 font-medium">{mov.numero_atendimentos} pacientes</span> : null}
                  </div>
                  {(mov.fornecedor || mov.nota_fiscal) && (
                    <div className="text-xs text-gray-500 mt-1.5">
                      {mov.fornecedor && <div>{mov.fornecedor}</div>}
                      {mov.nota_fiscal && <div className="text-gray-400">NF: {mov.nota_fiscal}</div>}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Aviso institucional */}
      <div className="flex items-start gap-2.5 mt-6 px-4 py-3 bg-blue-50/50 border border-blue-100 rounded-xl text-sm text-gray-500">
        <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <p>A disponibilidade apresentada corresponde ao estoque registrado no sistema e pode sofrer alterações ao longo do dia conforme dispensações e novas entradas.</p>
      </div>
    </div>
  );
}