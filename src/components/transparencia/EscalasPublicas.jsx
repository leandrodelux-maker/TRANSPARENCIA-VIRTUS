import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Clock, Users, Building2, Sun, CalendarDays, CalendarRange, MapPin, Zap, User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, addDays, startOfWeek, endOfWeek, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SectionHeader, EmptyState, FilterChip, ErrorState, FilterFeedback } from "./portal-ui";

const turnoLabels = {
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
  plantao_12h: "Plantão 12h",
  plantao_24h: "Plantão 24h",
};

const funcaoLabels = {
  enfermeiro: "Enfermeiro",
  medico: "Médico",
  tecnico_enfermagem: "Téc. de Enfermagem",
  motorista: "Motorista",
  guarda: "Guarda",
};

const categoriaCores = {
  enfermeiro: "bg-purple-100 text-purple-800",
  medico: "bg-blue-100 text-blue-800",
  tecnico_enfermagem: "bg-pink-100 text-pink-800",
  motorista: "bg-orange-100 text-orange-800",
  guarda: "bg-gray-200 text-gray-700",
};

const getFuncao = (escala) => {
  const key = escala.categoria || escala.tipo;
  return funcaoLabels[key] || key || "—";
};

const getCategoriaKey = (escala) => escala.categoria || escala.tipo || "";

const hojeStr = () => format(new Date(), "yyyy-MM-dd");
const amanhaStr = () => format(addDays(new Date(), 1), "yyyy-MM-dd");
const horaAtual = () => format(new Date(), "HH:mm");

export default function EscalasPublicas() {
  const [periodo, setPeriodo] = useState("hoje"); // hoje | amanha | semana | data | todos
  const [dataFiltro, setDataFiltro] = useState(hojeStr());
  const [filtroUnidade, setFiltroUnidade] = useState("todas");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroProfissional, setFiltroProfissional] = useState("todos");

  const { data: escalasSaude = [], isLoading: loadingSaude, isError: errorSaude, refetch: refetchSaude } = useQuery({
    queryKey: ["escalas-saude"],
    queryFn: () => base44.entities.EscalaSaude.list("-data", 500),
  });

  const { data: escalasMotorista = [], isLoading: loadingMotorista, isError: errorMotorista } = useQuery({
    queryKey: ["escalas-motorista"],
    queryFn: () => base44.entities.EscalaMotoristaGuarda.list("-data", 500),
  });

  const limparFiltros = () => {
    setPeriodo("hoje");
    setDataFiltro(hojeStr());
    setFiltroUnidade("todas");
    setFiltroCategoria("todas");
    setFiltroProfissional("todos");
  };

  const temFiltros = periodo !== "hoje" || filtroUnidade !== "todas" || filtroCategoria !== "todas" || filtroProfissional !== "todos";
  const filtrosAtivos = (filtroUnidade !== "todas" ? 1 : 0) + (filtroCategoria !== "todas" ? 1 : 0) + (filtroProfissional !== "todos" ? 1 : 0) + (periodo !== "hoje" ? 1 : 0);

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const getFuncionarioNome = (id) => {
    const func = funcionarios.find(f => f.id === id);
    return func?.nome_completo || "Profissional não identificado";
  };

  const getUnidadeNome = (id) => {
    const unidade = unidades.find(u => u.id === id);
    return unidade?.nome || "Unidade não cadastrada";
  };

  // Unifica escalas
  const todasEscalas = useMemo(() => {
    return [...escalasSaude, ...escalasMotorista].map(e => ({
      ...e,
      funcionario_nome: getFuncionarioNome(e.funcionario_id),
      unidade_nome: getUnidadeNome(e.unidade_id),
      funcao: getFuncao(e),
      categoria_key: getCategoriaKey(e),
    }));
  }, [escalasSaude, escalasMotorista, funcionarios, unidades]);

  // Escalas de hoje (destaque)
  const escalasHoje = useMemo(() => {
    const h = hojeStr();
    return todasEscalas.filter(e => e.data === h).sort((a, b) => (a.hora_entrada || "").localeCompare(b.hora_entrada || ""));
  }, [todasEscalas]);

  // Plantão atual e próximo (hoje)
  const { plantaoAtual, proximoPlantao } = useMemo(() => {
    const agora = horaAtual();
    const atual = escalasHoje.find(e => e.hora_entrada && e.hora_saida && agora >= e.hora_entrada && agora <= e.hora_saida);
    const proximo = !atual ? escalasHoje.find(e => e.hora_entrada && agora < e.hora_entrada) : null;
    return { plantaoAtual: atual || null, proximoPlantao: proximo || null };
  }, [escalasHoje]);

  // Opções de filtro dinâmicas
  const categoriasDisponiveis = useMemo(() => {
    const cats = new Set(todasEscalas.map(e => e.categoria_key).filter(Boolean));
    return Object.entries(funcaoLabels).filter(([key]) => cats.has(key));
  }, [todasEscalas]);

  const unidadesComEscalas = useMemo(() => {
    const ids = new Set(todasEscalas.map(e => e.unidade_id).filter(Boolean));
    return unidades.filter(u => ids.has(u.id)).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [todasEscalas, unidades]);

  const profissionaisComEscalas = useMemo(() => {
    const ids = new Set(todasEscalas.map(e => e.funcionario_id).filter(Boolean));
    return funcionarios.filter(f => ids.has(f.id)).sort((a, b) => (a.nome_completo || "").localeCompare(b.nome_completo || ""));
  }, [todasEscalas, funcionarios]);

  // Filtragem principal
  const escalasFiltradas = useMemo(() => {
    let resultado = todasEscalas;

    // Filtro de período
    if (periodo === "hoje") {
      resultado = resultado.filter(e => e.data === hojeStr());
    } else if (periodo === "amanha") {
      resultado = resultado.filter(e => e.data === amanhaStr());
    } else if (periodo === "semana") {
      const inicio = format(startOfWeek(new Date(), { weekStartsOn: 0 }), "yyyy-MM-dd");
      const fim = format(endOfWeek(new Date(), { weekStartsOn: 0 }), "yyyy-MM-dd");
      resultado = resultado.filter(e => e.data >= inicio && e.data <= fim);
    } else if (periodo === "data" && dataFiltro) {
      resultado = resultado.filter(e => e.data === dataFiltro);
    }

    if (filtroUnidade !== "todas") resultado = resultado.filter(e => e.unidade_id === filtroUnidade);
    if (filtroCategoria !== "todas") resultado = resultado.filter(e => e.categoria_key === filtroCategoria);
    if (filtroProfissional !== "todos") resultado = resultado.filter(e => e.funcionario_id === filtroProfissional);

    return resultado.sort((a, b) => {
      if (a.data !== b.data) return a.data.localeCompare(b.data);
      return (a.hora_entrada || "").localeCompare(b.hora_entrada || "");
    });
  }, [todasEscalas, periodo, dataFiltro, filtroUnidade, filtroCategoria, filtroProfissional]);

  // Agrupar por unidade
  const escalasPorUnidade = useMemo(() => {
    const grupos = {};
    escalasFiltradas.forEach(e => {
      const key = e.unidade_id || "sem-unidade";
      if (!grupos[key]) grupos[key] = { unidade_nome: e.unidade_nome, escalas: [] };
      grupos[key].escalas.push(e);
    });
    return Object.entries(grupos).sort((a, b) => a[1].unidade_nome.localeCompare(b[1].unidade_nome));
  }, [escalasFiltradas]);

  const setAtalho = (p) => {
    setPeriodo(p);
    if (p === "data") setDataFiltro(hojeStr());
  };

  const isLoading = loadingSaude || loadingMotorista;
  const isError = errorSaude || errorMotorista;

  if (isLoading) {
    return (
      <div>
        <SectionHeader icon={Calendar} title="Escalas dos Profissionais" subtitle="Carregando..." />
        <Skeleton className="h-40 w-full mb-4 rounded-3xl" />
        <Skeleton className="h-10 w-full mb-4 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-11 rounded-xl" />)}
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-4">
            <Skeleton className="h-12 w-full" />
            {[1, 2, 3].map(j => (
              <div key={j} className="flex items-center gap-4 px-5 py-3 border-b border-gray-50">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <SectionHeader icon={Calendar} title="Escalas dos Profissionais" subtitle="Consulta de escalas de atendimento" />
        <ErrorState onRetry={refetchSaude} />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Calendar}
        title="Escalas dos Profissionais"
        subtitle="Consulte as escalas de atendimento dos profissionais da rede municipal de saúde."
      />

      {/* Escalas de Hoje - destaque */}
      {escalasHoje.length > 0 && (
        <section className="mb-8 bg-gradient-to-br from-green-50 to-teal-50 rounded-3xl border border-green-100 p-5 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sun className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-bold text-gray-900">Escalas de Hoje</h2>
            <Badge className="bg-green-600 text-white border-0 ml-1">{escalasHoje.length}</Badge>
          </div>

          {/* Indicadores de plantão */}
          {(plantaoAtual || proximoPlantao) && (
            <div className="flex flex-wrap gap-3 mb-4">
              {plantaoAtual && (
                <div className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-xl text-sm font-medium">
                  <Zap className="w-4 h-4" />
                  Em plantão agora: <span className="font-bold">{plantaoAtual.funcionario_nome}</span>
                  <span className="opacity-80">· {plantaoAtual.hora_entrada}–{plantaoAtual.hora_saida}</span>
                </div>
              )}
              {proximoPlantao && !plantaoAtual && (
                <div className="flex items-center gap-2 px-3 py-2 bg-white text-green-700 border border-green-200 rounded-xl text-sm font-medium">
                  <Clock className="w-4 h-4" />
                  Próximo plantão: <span className="font-bold">{proximoPlantao.funcionario_nome}</span>
                  <span className="text-gray-500">· {proximoPlantao.hora_entrada}–{proximoPlantao.hora_saida}</span>
                </div>
              )}
            </div>
          )}

          {/* Hoje: agrupado por unidade */}
          <div className="space-y-4">
            {Object.entries(
              escalasHoje.reduce((acc, e) => {
                const key = e.unidade_id || "sem-unidade";
                if (!acc[key]) acc[key] = { unidade_nome: e.unidade_nome, escalas: [] };
                acc[key].escalas.push(e);
                return acc;
              }, {})
            ).sort((a, b) => a[1].unidade_nome.localeCompare(b[1].unidade_nome)).map(([key, grupo]) => (
              <div key={key} className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-green-50/50 border-b border-green-100">
                  <Building2 className="w-4 h-4 text-green-600" />
                  <h3 className="font-semibold text-sm text-gray-800">{grupo.unidade_nome}</h3>
                  <span className="text-xs text-gray-400 ml-auto">{grupo.escalas.length} profissional(is)</span>
                </div>
                {/* Desktop table */}
                <div className="hidden sm:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="font-semibold text-xs">Profissional</TableHead>
                        <TableHead className="font-semibold text-xs">Função</TableHead>
                        <TableHead className="font-semibold text-xs">Horário/Plantão</TableHead>
                        <TableHead className="font-semibold text-xs text-center">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {grupo.escalas.map((e, idx) => {
                        const isAtual = plantaoAtual?.id === e.id;
                        const isProximo = proximoPlantao?.id === e.id;
                        return (
                          <TableRow key={idx} className={isAtual ? "bg-green-50" : isProximo ? "bg-amber-50/50" : ""}>
                            <TableCell className="font-medium text-sm py-2.5">{e.funcionario_nome}</TableCell>
                            <TableCell><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${categoriaCores[e.categoria_key] || "bg-gray-100 text-gray-600"}`}>{e.funcao}</span></TableCell>
                            <TableCell className="text-sm text-gray-600">
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-gray-400" />{e.hora_entrada}–{e.hora_saida}</span>
                              <span className="text-xs text-gray-400 ml-4">{turnoLabels[e.turno]}</span>
                            </TableCell>
                            <TableCell className="text-center">
                              {isAtual ? <Badge className="bg-green-600 text-white border-0 text-xs">Em plantão</Badge>
                                : isProximo ? <Badge variant="outline" className="text-xs text-amber-700 border-amber-300">Próximo</Badge>
                                : <span className="text-xs text-gray-300">—</span>}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                {/* Mobile cards */}
                <div className="sm:hidden divide-y divide-gray-50">
                  {grupo.escalas.map((e, idx) => {
                    const isAtual = plantaoAtual?.id === e.id;
                    const isProximo = proximoPlantao?.id === e.id;
                    return (
                      <div key={idx} className={`p-3 ${isAtual ? "bg-green-50" : isProximo ? "bg-amber-50/40" : ""}`}>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h4 className="font-semibold text-sm text-gray-900 leading-tight">{e.funcionario_nome}</h4>
                          {isAtual ? <Badge className="bg-green-600 text-white border-0 text-xs flex-shrink-0">Em plantão</Badge>
                            : isProximo ? <Badge variant="outline" className="text-xs text-amber-700 border-amber-300 flex-shrink-0">Próximo</Badge> : null}
                        </div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${categoriaCores[e.categoria_key] || "bg-gray-100 text-gray-600"}`}>{e.funcao}</span>
                          <span className="text-xs text-gray-400">{turnoLabels[e.turno]}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <Clock className="w-3 h-3 text-gray-400" />{e.hora_entrada}–{e.hora_saida}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Atalhos de período */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <FilterChip active={periodo === "hoje"} onClick={() => setAtalho("hoje")}>
          <Sun className="w-3.5 h-3.5 inline mr-1" />Hoje
        </FilterChip>
        <FilterChip active={periodo === "amanha"} onClick={() => setAtalho("amanha")}>
          <CalendarDays className="w-3.5 h-3.5 inline mr-1" />Amanhã
        </FilterChip>
        <FilterChip active={periodo === "semana"} onClick={() => setAtalho("semana")}>
          <CalendarRange className="w-3.5 h-3.5 inline mr-1" />Esta semana
        </FilterChip>
        <FilterChip active={periodo === "todos"} onClick={() => setAtalho("todos")}>Todas</FilterChip>
        <div className="flex items-center gap-2 ml-1">
          <input
            type="date"
            value={dataFiltro}
            onChange={(e) => { setDataFiltro(e.target.value); setPeriodo("data"); }}
            className="h-9 px-3 rounded-lg border border-gray-200 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500/30"
          />
        </div>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <Select value={filtroUnidade} onValueChange={setFiltroUnidade}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Unidade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as unidades</SelectItem>
            {unidadesComEscalas.map(u => (
              <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Categoria profissional" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as categorias</SelectItem>
            {categoriasDisponiveis.map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filtroProfissional} onValueChange={setFiltroProfissional}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Profissional" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os profissionais</SelectItem>
            {profissionaisComEscalas.map(f => (
              <SelectItem key={f.id} value={f.id}>{f.nome_completo}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Contador + feedback */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{escalasFiltradas.length}</span> escala(s) encontrada(s)
        </p>
        {temFiltros && <FilterFeedback count={filtrosAtivos} onClear={limparFiltros} />}
      </div>

      {/* Resultados agrupados por unidade */}
      {escalasFiltradas.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Nenhuma escala encontrada"
          subtitle={temFiltros ? "Ajuste o período, unidade ou filtros para ver mais resultados" : "Não há escalas cadastradas"}
          onClear={temFiltros ? limparFiltros : undefined}
        />
      ) : (
        <div className="space-y-6">
          {escalasPorUnidade.map(([unidadeId, grupo]) => (
            <div key={unidadeId} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
                <MapPin className="w-4 h-4 text-green-600" />
                <h3 className="font-bold text-sm text-gray-800">{grupo.unidade_nome}</h3>
                <span className="text-xs text-gray-400 ml-auto">{grupo.escalas.length} escala(s)</span>
              </div>

              {/* Desktop: tabela */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold text-xs">Data</TableHead>
                      <TableHead className="font-semibold text-xs">Profissional</TableHead>
                      <TableHead className="font-semibold text-xs">Função</TableHead>
                      <TableHead className="font-semibold text-xs">Horário</TableHead>
                      <TableHead className="font-semibold text-xs">Turno</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {grupo.escalas.map((e, idx) => {
                      const isHoje = e.data === hojeStr();
                      return (
                        <TableRow key={idx} className={isHoje ? "bg-green-50/40" : ""}>
                          <TableCell className="text-sm whitespace-nowrap">
                            <span className="font-medium capitalize">{format(new Date(e.data + "T00:00:00"), "EEE, dd/MM", { locale: ptBR })}</span>
                            {isHoje && <Badge className="ml-1.5 bg-green-100 text-green-700 border-0 text-xs">Hoje</Badge>}
                          </TableCell>
                          <TableCell className="font-medium text-sm">{e.funcionario_nome}</TableCell>
                          <TableCell><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${categoriaCores[e.categoria_key] || "bg-gray-100 text-gray-600"}`}>{e.funcao}</span></TableCell>
                          <TableCell className="text-sm text-gray-600 whitespace-nowrap">{e.hora_entrada}–{e.hora_saida}</TableCell>
                          <TableCell className="text-xs text-gray-500">{turnoLabels[e.turno] || "—"}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile: cards */}
              <div className="md:hidden divide-y divide-gray-50">
                {grupo.escalas.map((e, idx) => {
                  const isHoje = e.data === hojeStr();
                  return (
                    <div key={idx} className={`p-3.5 ${isHoje ? "bg-green-50/40" : ""}`}>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div>
                          <h4 className="font-semibold text-sm text-gray-900 leading-tight">{e.funcionario_nome}</h4>
                          <p className="text-xs text-gray-400 mt-0.5 capitalize">{format(new Date(e.data + "T00:00:00"), "EEEE, dd 'de' MMMM", { locale: ptBR })}{isHoje && " · Hoje"}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${categoriaCores[e.categoria_key] || "bg-gray-100 text-gray-600"}`}>{e.funcao}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-600 mt-1.5">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-gray-400" />{e.hora_entrada}–{e.hora_saida}</span>
                        <span className="text-gray-400">{turnoLabels[e.turno] || "—"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}