import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Phone, Clock, Stethoscope, Building2, Heart, Search, ChevronDown, ChevronUp, Navigation } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader, EmptyState, FilterChip, ErrorState, FilterFeedback, SearchFeedback } from "./portal-ui";

export default function UnidadesPublicas() {
  const [tipoFiltro, setTipoFiltro] = useState("todos");
  const [servicoFiltro, setServicoFiltro] = useState("todos");
  const [termoBusca, setTermoBusca] = useState("");
  const [unidadeExpandida, setUnidadeExpandida] = useState(null);

  const { data: unidades = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["unidades-ativas"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }, "-created_date"),
  });

  const limparFiltros = () => {
    setTipoFiltro("todos");
    setServicoFiltro("todos");
    setTermoBusca("");
  };

  const temFiltros = tipoFiltro !== "todos" || servicoFiltro !== "todos" || termoBusca.trim() !== "";
  const filtrosAtivos = (tipoFiltro !== "todos" ? 1 : 0) + (servicoFiltro !== "todos" ? 1 : 0) + (termoBusca.trim() ? 1 : 0);

  const tiposDisponiveis = useMemo(() => {
    const tipos = [...new Set(unidades.map(u => u.tipo).filter(Boolean))];
    return tipos.sort();
  }, [unidades]);

  const servicosDisponiveis = useMemo(() => {
    const servicos = new Set();
    unidades.forEach(u => (u.servicos_prestados || []).forEach(s => servicos.add(s)));
    return [...servicos].sort();
  }, [unidades]);

  const unidadesFiltradas = useMemo(() => {
    let filtradas = unidades;
    if (tipoFiltro !== "todos") filtradas = filtradas.filter(u => u.tipo === tipoFiltro);
    if (servicoFiltro !== "todos") filtradas = filtradas.filter(u => (u.servicos_prestados || []).includes(servicoFiltro));
    if (termoBusca.trim()) {
      const termo = termoBusca.toLowerCase();
      filtradas = filtradas.filter(u =>
        u.nome?.toLowerCase().includes(termo) ||
        (u.servicos_prestados || []).some(s => s.toLowerCase().includes(termo)) ||
        u.bairro?.toLowerCase().includes(termo) ||
        u.endereco?.toLowerCase().includes(termo)
      );
    }
    return filtradas;
  }, [unidades, tipoFiltro, servicoFiltro, termoBusca]);

  const getImagemUnidade = (tipo) => {
    const imagens = {
      "UBS": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80",
      "USF": "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=800&q=80",
      "Hospital": "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800&q=80",
      "Policlínica": "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&q=80",
      "Laboratório": "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&q=80",
      "Centro de Especialidades": "https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?w=800&q=80"
    };
    return imagens[tipo] || "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80";
  };

  if (isLoading) {
    return (
      <div>
        <SectionHeader icon={Building2} title="Unidades de Saúde" subtitle="Carregando unidades..." />
        <Skeleton className="h-12 w-full max-w-2xl mb-4 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <Skeleton className="h-44 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <SectionHeader icon={Building2} title="Unidades de Saúde" subtitle="Consulta de unidades municipais" />
        <ErrorState onRetry={refetch} />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Building2}
        title="Unidades de Saúde"
        subtitle={`${unidadesFiltradas.length} unidade${unidadesFiltradas.length !== 1 ? "s" : ""} disponíve${unidadesFiltradas.length !== 1 ? "is" : "l"} para atendimento`}
      />

      {/* Busca em destaque */}
      <div className="relative mb-4 max-w-2xl">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          placeholder="Buscar unidade ou serviço..."
          value={termoBusca}
          onChange={(e) => setTermoBusca(e.target.value)}
          className="pl-11 h-12 text-base rounded-xl"
          aria-label="Buscar unidade ou serviço"
        />
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <Select value={tipoFiltro} onValueChange={setTipoFiltro}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Tipo de unidade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            {tiposDisponiveis.map(tipo => (
              <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={servicoFiltro} onValueChange={setServicoFiltro} disabled={servicosDisponiveis.length === 0}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Serviço oferecido" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os serviços</SelectItem>
            {servicosDisponiveis.map(servico => (
              <SelectItem key={servico} value={servico}>{servico}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Feedback de filtros ativos */}
      {temFiltros && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <SearchFeedback term={termoBusca} onClear={() => setTermoBusca("")} />
          <FilterFeedback count={filtrosAtivos} onClear={limparFiltros} />
        </div>
      )}

      {/* Cards */}
      {unidadesFiltradas.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nenhuma unidade encontrada"
          subtitle={temFiltros ? "Ajuste a busca ou os filtros para ver mais resultados" : "Não há unidades cadastradas"}
          onClear={temFiltros ? limparFiltros : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {unidadesFiltradas.map((unidade) => {
            const expandida = unidadeExpandida === unidade.id;
            const todosServicos = unidade.servicos_prestados || [];
            return (
              <div
                key={unidade.id}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={getImagemUnidade(unidade.tipo)}
                    alt={unidade.nome}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <Badge className="absolute top-3 right-3 bg-white/95 text-green-700 border-0 shadow-sm backdrop-blur-sm">
                    {unidade.tipo}
                  </Badge>
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-lg font-bold text-white drop-shadow-lg line-clamp-2">{unidade.nome}</h3>
                  </div>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col">
                  <div className="flex items-start gap-3 text-sm">
                    <div className="mt-0.5 p-2 bg-green-50 rounded-lg flex-shrink-0"><MapPin className="w-4 h-4 text-green-600" /></div>
                    <div className="min-w-0">
                      <p className="text-gray-700 font-medium">{unidade.endereco}</p>
                      {unidade.bairro && <p className="text-gray-500 text-xs mt-0.5">{unidade.bairro}</p>}
                    </div>
                  </div>

                  {unidade.telefone && (
                    <div className="flex items-center gap-3 text-sm">
                      <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0"><Phone className="w-4 h-4 text-blue-600" /></div>
                      <span className="text-gray-700 font-medium">{unidade.telefone}</span>
                    </div>
                  )}

                  {unidade.horario_funcionamento && (
                    <div className="flex items-center gap-3 text-sm">
                      <div className="p-2 bg-amber-50 rounded-lg flex-shrink-0"><Clock className="w-4 h-4 text-amber-600" /></div>
                      <span className="text-gray-700">{unidade.horario_funcionamento}</span>
                    </div>
                  )}

                  {todosServicos.length > 0 && (
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 p-2 bg-purple-50 rounded-lg flex-shrink-0"><Stethoscope className="w-4 h-4 text-purple-600" /></div>
                        <div className="flex-1 flex flex-wrap gap-1.5">
                          {todosServicos.slice(0, expandida ? todosServicos.length : 4).map((servico, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs border-green-200 text-green-700 bg-green-50/50">{servico}</Badge>
                          ))}
                          {!expandida && todosServicos.length > 4 && (
                            <Badge variant="outline" className="text-xs border-gray-200 text-gray-500">+{todosServicos.length - 4}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Detalhes expandidos */}
                  {expandida && (unidade.latitude != null && unidade.longitude != null) && (
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-start gap-3 text-sm">
                        <div className="mt-0.5 p-2 bg-teal-50 rounded-lg flex-shrink-0"><Navigation className="w-4 h-4 text-teal-600" /></div>
                        <div className="text-xs text-gray-500">
                          <p>Latitude: {unidade.latitude}</p>
                          <p>Longitude: {unidade.longitude}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-auto pt-3">
                    <button
                      onClick={() => setUnidadeExpandida(expandida ? null : unidade.id)}
                      aria-expanded={expandida}
                      aria-label={expandida ? `Ver menos detalhes de ${unidade.nome}` : `Ver detalhes de ${unidade.nome}`}
                      className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-green-700 hover:text-green-800 hover:bg-green-50 rounded-lg py-2 transition-colors"
                    >
                      {expandida ? (<><ChevronUp className="w-4 h-4" aria-hidden="true" />Ver menos</>) : (<><ChevronDown className="w-4 h-4" aria-hidden="true" />Ver detalhes da unidade</>)}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}