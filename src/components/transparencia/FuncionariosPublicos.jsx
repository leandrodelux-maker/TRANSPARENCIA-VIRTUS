import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Search, Briefcase, Building2, CheckCircle2, Circle, ChevronLeft, ChevronRight, UserCheck, Layers } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader, EmptyState, StatCard, ErrorState, FilterFeedback, SearchFeedback } from "./portal-ui";

const setorLabels = {
  enfermagem: "Enfermagem",
  medico: "Médicos",
  tecnico_enfermagem: "Téc. de Enfermagem",
  farmacia: "Farmácia",
  laboratorio: "Laboratório",
  acs: "Agentes Comunitários",
  ace: "Combate a Endemias",
  administrativo: "Administrativo",
  saude_bucal: "Saúde Bucal",
  motorista: "Motoristas",
  guarda: "Guardas",
  limpeza: "Limpeza",
  manutencao: "Manutenção",
  outras_areas: "Outras Áreas",
};

const contratoLabels = {
  efetivo: "Efetivo",
  contrato: "Contrato",
  terceirizado: "Terceirizado",
  estagiario: "Estagiário",
};

const ITENS_POR_PAGINA = 10;

export default function FuncionariosPublicos() {
  const [termoBusca, setTermoBusca] = useState("");
  const [filtroUnidade, setFiltroUnidade] = useState("todas");
  const [filtroSetor, setFiltroSetor] = useState("todos");
  const [filtroSituacao, setFiltroSituacao] = useState("todas");
  const [filtroVinculo, setFiltroVinculo] = useState("todos");
  const [ordenacao, setOrdenacao] = useState("az");
  const [pagina, setPagina] = useState(0);

  const { data: funcionarios = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const getUnidadeNome = (id) => {
    const unidade = unidades.find(u => u.id === id);
    return unidade?.nome || "Não vinculado";
  };

  // Indicadores
  const indicadores = useMemo(() => {
    const ativos = funcionarios.filter(f => f.ativo !== false).length;
    const setoresUsados = new Set(funcionarios.map(f => f.setor).filter(Boolean));
    const unidadesComFunc = new Set(funcionarios.map(f => f.unidade_id).filter(Boolean));
    return {
      total: funcionarios.length,
      ativos,
      unidades: unidadesComFunc.size,
      categorias: setoresUsados.size,
    };
  }, [funcionarios]);

  // Opções de filtro dinâmicas (só o que existe nos dados)
  const setoresDisponiveis = useMemo(() => {
    const setores = new Set(funcionarios.map(f => f.setor).filter(Boolean));
    return Object.entries(setorLabels).filter(([key]) => setores.has(key));
  }, [funcionarios]);

  const vinculosDisponiveis = useMemo(() => {
    const tipos = new Set(funcionarios.map(f => f.tipo_contrato).filter(Boolean));
    return Object.entries(contratoLabels).filter(([key]) => tipos.has(key));
  }, [funcionarios]);

  const unidadesComFuncionarios = useMemo(() => {
    const idsUsados = new Set(funcionarios.map(f => f.unidade_id).filter(Boolean));
    return unidades.filter(u => idsUsados.has(u.id));
  }, [funcionarios, unidades]);

  // Filtragem
  const funcionariosFiltrados = useMemo(() => {
    const termo = termoBusca.trim().toLowerCase();
    let resultado = funcionarios;

    if (termo) {
      resultado = resultado.filter(f => {
        const nome = (f.nome_completo || "").toLowerCase();
        const cargo = (f.cargo || "").toLowerCase();
        const unidadeNome = getUnidadeNome(f.unidade_id).toLowerCase();
        return nome.includes(termo) || cargo.includes(termo) || unidadeNome.includes(termo);
      });
    }
    if (filtroUnidade !== "todas") resultado = resultado.filter(f => f.unidade_id === filtroUnidade);
    if (filtroSetor !== "todos") resultado = resultado.filter(f => f.setor === filtroSetor);
    if (filtroVinculo !== "todos") resultado = resultado.filter(f => f.tipo_contrato === filtroVinculo);
    if (filtroSituacao === "ativo") resultado = resultado.filter(f => f.ativo !== false);
    else if (filtroSituacao === "inativo") resultado = resultado.filter(f => f.ativo === false);

    // Ordenação alfabética
    resultado = [...resultado].sort((a, b) => {
      const nomeA = (a.nome_completo || "").toLowerCase();
      const nomeB = (b.nome_completo || "").toLowerCase();
      return ordenacao === "az" ? nomeA.localeCompare(nomeB) : nomeB.localeCompare(nomeA);
    });

    return resultado;
  }, [funcionarios, termoBusca, filtroUnidade, filtroSetor, filtroVinculo, filtroSituacao, ordenacao, unidades]);

  // Paginação
  const totalPaginas = Math.ceil(funcionariosFiltrados.length / ITENS_POR_PAGINA);
  const inicio = pagina * ITENS_POR_PAGINA;
  const funcionariosPagina = funcionariosFiltrados.slice(inicio, inicio + ITENS_POR_PAGINA);

  const resetPagina = () => setPagina(0);

  const temFiltros = termoBusca || filtroUnidade !== "todas" || filtroSetor !== "todos" || filtroSituacao !== "todas" || filtroVinculo !== "todos";

  const limparFiltros = () => {
    setTermoBusca("");
    setFiltroUnidade("todas");
    setFiltroSetor("todos");
    setFiltroSituacao("todas");
    setFiltroVinculo("todos");
    resetPagina();
  };

  const filtrosAtivos = (filtroUnidade !== "todas" ? 1 : 0) + (filtroSetor !== "todos" ? 1 : 0) + (filtroSituacao !== "todas" ? 1 : 0) + (filtroVinculo !== "todos" ? 1 : 0) + (termoBusca.trim() ? 1 : 0);

  if (isLoading) {
    return (
      <div>
        <SectionHeader icon={Users} title="Funcionários da Saúde" subtitle="Carregando..." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
              <Skeleton className="w-11 h-11 rounded-xl flex-shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-6 w-14" />
              </div>
            </div>
          ))}
        </div>
        <Skeleton className="h-12 w-full mb-4 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-11 rounded-xl" />)}
        </div>
        <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-gray-50">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full ml-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <SectionHeader icon={Users} title="Funcionários da Saúde" subtitle="Consulta de profissionais" />
        <ErrorState onRetry={refetch} />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Users}
        title="Funcionários da Saúde"
        subtitle="Consulte os profissionais vinculados à Secretaria Municipal de Saúde."
      />

      {/* Indicadores */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label="Total de profissionais" value={indicadores.total} color="blue" />
        <StatCard icon={UserCheck} label="Profissionais ativos" value={indicadores.ativos} color="green" />
        <StatCard icon={Building2} label="Unidades" value={indicadores.unidades} color="teal" />
        <StatCard icon={Layers} label="Categorias profissionais" value={indicadores.categorias} color="purple" />
      </div>

      {/* Busca principal */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          placeholder="Buscar profissional por nome, cargo ou unidade..."
          value={termoBusca}
          onChange={(e) => { setTermoBusca(e.target.value); resetPagina(); }}
          className="pl-11 h-12 text-base rounded-xl"
          aria-label="Buscar profissional por nome, cargo ou unidade"
        />
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Select value={filtroUnidade} onValueChange={(v) => { setFiltroUnidade(v); resetPagina(); }}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Unidade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as unidades</SelectItem>
            {unidadesComFuncionarios.map(u => (
              <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filtroSetor} onValueChange={(v) => { setFiltroSetor(v); resetPagina(); }}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Cargo/Função" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os cargos</SelectItem>
            {setoresDisponiveis.map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filtroSituacao} onValueChange={(v) => { setFiltroSituacao(v); resetPagina(); }}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Situação" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as situações</SelectItem>
            <SelectItem value="ativo">Ativo</SelectItem>
            <SelectItem value="inativo">Inativo</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroVinculo} onValueChange={(v) => { setFiltroVinculo(v); resetPagina(); }}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Tipo de vínculo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os vínculos</SelectItem>
            {vinculosDisponiveis.map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Feedback de filtros ativos */}
      {temFiltros && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SearchFeedback term={termoBusca} onClear={() => { setTermoBusca(""); resetPagina(); }} />
          <FilterFeedback count={filtrosAtivos} onClear={limparFiltros} />
        </div>
      )}

      {/* Contador + ordenação */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{funcionariosFiltrados.length}</span> resultado{funcionariosFiltrados.length !== 1 ? "s" : ""} encontrado{funcionariosFiltrados.length !== 1 ? "s" : ""}
          {temFiltros && <span className="text-gray-400 ml-1">· filtrado</span>}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Ordenar:</span>
          <Select value={ordenacao} onValueChange={setOrdenacao}>
            <SelectTrigger className="h-9 w-40 rounded-lg text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="az">Nome (A-Z)</SelectItem>
              <SelectItem value="za">Nome (Z-A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Resultados */}
      {funcionariosFiltrados.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum profissional encontrado"
          subtitle={temFiltros ? "Ajuste a busca ou os filtros para ver mais resultados" : "Não há profissionais cadastrados"}
          onClear={temFiltros ? limparFiltros : undefined}
        />
      ) : (
        <>
          {/* Desktop: tabela */}
          <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 hover:bg-gray-50">
                    <TableHead className="font-semibold">Nome</TableHead>
                    <TableHead className="font-semibold">Cargo/Função</TableHead>
                    <TableHead className="font-semibold">Unidade/Lotação</TableHead>
                    <TableHead className="font-semibold">Vínculo</TableHead>
                    <TableHead className="font-semibold text-center">Situação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {funcionariosPagina.map((func) => {
                    const ativo = func.ativo !== false;
                    return (
                      <TableRow key={func.id} className="hover:bg-green-50/30">
                        <TableCell className="font-medium text-gray-900">{func.nome_completo}</TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-700">{func.cargo || "—"}</div>
                          {func.setor && (
                            <div className="text-xs text-gray-400 mt-0.5">{setorLabels[func.setor] || func.setor}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">{getUnidadeNome(func.unidade_id)}</TableCell>
                        <TableCell>
                          {func.tipo_contrato ? (
                            <Badge variant="outline" className="text-xs font-normal">{contratoLabels[func.tipo_contrato] || func.tipo_contrato}</Badge>
                          ) : "—"}
                        </TableCell>
                        <TableCell className="text-center">
                          {ativo ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Ativo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                              <Circle className="w-3.5 h-3.5" /> Inativo
                            </span>
                          )}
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
            {funcionariosPagina.map((func) => {
              const ativo = func.ativo !== false;
              return (
                <div key={func.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900 leading-tight">{func.nome_completo}</h3>
                    {ativo ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 flex-shrink-0">
                        <CheckCircle2 className="w-3 h-3" /> Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 flex-shrink-0">
                        <Circle className="w-3 h-3" /> Inativo
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5 text-sm">
                    {func.cargo && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <Briefcase className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        {func.cargo}
                        {func.setor && <span className="text-gray-400 text-xs">· {setorLabels[func.setor] || func.setor}</span>}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-gray-600">
                      <Building2 className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      {getUnidadeNome(func.unidade_id)}
                    </div>
                    {func.tipo_contrato && (
                      <div className="pt-1">
                        <Badge variant="outline" className="text-xs font-normal">{contratoLabels[func.tipo_contrato] || func.tipo_contrato}</Badge>
                      </div>
                    )}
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
                aria-label="Página anterior"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="text-sm text-gray-600 px-2" aria-current="page">
                Página <span className="font-semibold text-gray-900">{pagina + 1}</span> de <span className="font-semibold text-gray-900">{totalPaginas}</span>
              </span>
              <button
                onClick={() => setPagina(p => Math.min(totalPaginas - 1, p + 1))}
                disabled={pagina >= totalPaginas - 1}
                aria-label="Próxima página"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}