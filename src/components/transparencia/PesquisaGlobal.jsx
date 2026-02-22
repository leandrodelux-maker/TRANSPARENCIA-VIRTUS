import React, { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Building2, Users, Car, Pill, Calendar, X, MapPin, Phone, Stethoscope, Clock, ExternalLink, FileText } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import Fuse from "fuse.js";

export default function PesquisaGlobal({ isOpen, onClose, onNavigate }) {
  const [termoPesquisa, setTermoPesquisa] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [resultados, setResultados] = useState({
    unidades: [],
    funcionarios: [],
    veiculos: [],
    medicamentos: [],
    escalas: []
  });

  const { data: unidades = [], isLoading: loadingUnidades } = useQuery({
    queryKey: ["unidades-pesquisa"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }),
    enabled: isOpen
  });

  const { data: funcionarios = [], isLoading: loadingFuncionarios } = useQuery({
    queryKey: ["funcionarios-pesquisa"],
    queryFn: () => base44.entities.Funcionario.filter({ ativo: true }),
    enabled: isOpen
  });

  const { data: veiculos = [], isLoading: loadingVeiculos } = useQuery({
    queryKey: ["veiculos-pesquisa"],
    queryFn: () => base44.entities.Veiculo.list(),
    enabled: isOpen
  });

  const { data: medicamentos = [], isLoading: loadingMedicamentos } = useQuery({
    queryKey: ["medicamentos-pesquisa"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }),
    enabled: isOpen
  });

  const { data: escalas = [] } = useQuery({
    queryKey: ["escalas-pesquisa"],
    queryFn: async () => {
      const [saude, motorista] = await Promise.all([
        base44.entities.EscalaSaude.list(),
        base44.entities.EscalaMotoristaGuarda.list()
      ]);
      return [...saude, ...motorista];
    },
    enabled: isOpen
  });

  // Configurar Fuse.js para busca fuzzy
  const fuseUnidades = useMemo(() => new Fuse(unidades, {
    keys: ['nome', 'endereco', 'bairro', 'tipo'],
    threshold: 0.3,
    includeScore: true
  }), [unidades]);

  const fuseFuncionarios = useMemo(() => new Fuse(funcionarios, {
    keys: ['nome_completo', 'cargo', 'setor'],
    threshold: 0.3,
    includeScore: true
  }), [funcionarios]);

  const fuseVeiculos = useMemo(() => new Fuse(veiculos, {
    keys: ['placa', 'modelo', 'tipo'],
    threshold: 0.3,
    includeScore: true
  }), [veiculos]);

  const fuseMedicamentos = useMemo(() => new Fuse(medicamentos, {
    keys: ['nome', 'principio_ativo', 'forma_farmaceutica'],
    threshold: 0.3,
    includeScore: true
  }), [medicamentos]);

  useEffect(() => {
    if (!termoPesquisa || termoPesquisa.length < 2) {
      setResultados({ unidades: [], funcionarios: [], veiculos: [], medicamentos: [], escalas: [] });
      return;
    }

    // Usar busca fuzzy com Fuse.js
    const unidadesResult = fuseUnidades.search(termoPesquisa).slice(0, 5).map(r => r.item);
    const funcionariosResult = fuseFuncionarios.search(termoPesquisa).slice(0, 5).map(r => r.item);
    const veiculosResult = fuseVeiculos.search(termoPesquisa).slice(0, 5).map(r => r.item);
    const medicamentosResult = fuseMedicamentos.search(termoPesquisa).slice(0, 5).map(r => r.item);

    setResultados({
      unidades: unidadesResult,
      funcionarios: funcionariosResult,
      veiculos: veiculosResult,
      medicamentos: medicamentosResult,
      escalas: []
    });
  }, [termoPesquisa, fuseUnidades, fuseFuncionarios, fuseVeiculos, fuseMedicamentos]);

  // Filtrar resultados por tipo
  const resultadosFiltrados = useMemo(() => {
    if (filtroTipo === "todos") return resultados;
    
    const filtrado = {
      unidades: filtroTipo === "unidades" ? resultados.unidades : [],
      funcionarios: filtroTipo === "funcionarios" ? resultados.funcionarios : [],
      veiculos: filtroTipo === "veiculos" ? resultados.veiculos : [],
      medicamentos: filtroTipo === "medicamentos" ? resultados.medicamentos : [],
      escalas: []
    };
    return filtrado;
  }, [resultados, filtroTipo]);

  const totalResultados = Object.values(resultadosFiltrados).reduce((acc, arr) => acc + arr.length, 0);
  const isLoading = loadingUnidades || loadingFuncionarios || loadingVeiculos || loadingMedicamentos;

  const handleNavigateToAdmin = (tab) => {
    if (onNavigate) {
      onNavigate(tab);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-emerald-600" />
            Pesquisar no Portal
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Digite para pesquisar unidades, funcionários, veículos, medicamentos..."
              value={termoPesquisa}
              onChange={(e) => setTermoPesquisa(e.target.value)}
              className="pl-10 pr-10 h-12 text-lg"
              autoFocus
            />
            {termoPesquisa && (
              <button
                onClick={() => setTermoPesquisa("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Filtros de tipo */}
          {termoPesquisa.length >= 2 && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={filtroTipo === "todos" ? "default" : "outline"}
                onClick={() => setFiltroTipo("todos")}
              >
                Todos
              </Button>
              <Button
                size="sm"
                variant={filtroTipo === "unidades" ? "default" : "outline"}
                onClick={() => setFiltroTipo("unidades")}
              >
                <Building2 className="w-3 h-3 mr-1" />
                Unidades ({resultados.unidades.length})
              </Button>
              <Button
                size="sm"
                variant={filtroTipo === "funcionarios" ? "default" : "outline"}
                onClick={() => setFiltroTipo("funcionarios")}
              >
                <Users className="w-3 h-3 mr-1" />
                Funcionários ({resultados.funcionarios.length})
              </Button>
              <Button
                size="sm"
                variant={filtroTipo === "veiculos" ? "default" : "outline"}
                onClick={() => setFiltroTipo("veiculos")}
              >
                <Car className="w-3 h-3 mr-1" />
                Veículos ({resultados.veiculos.length})
              </Button>
              <Button
                size="sm"
                variant={filtroTipo === "medicamentos" ? "default" : "outline"}
                onClick={() => setFiltroTipo("medicamentos")}
              >
                <Pill className="w-3 h-3 mr-1" />
                Medicamentos ({resultados.medicamentos.length})
              </Button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto mt-4 space-y-6">
          {isLoading && termoPesquisa.length >= 2 && (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && termoPesquisa.length >= 2 && totalResultados === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">Nenhum resultado encontrado para "{termoPesquisa}"</p>
              <p className="text-sm text-gray-400 mt-1">Tente usar outros termos de pesquisa</p>
            </div>
          )}

          {termoPesquisa.length < 2 && !isLoading && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-emerald-600" />
              </div>
              <p className="text-gray-600 font-medium">Comece a digitar para pesquisar</p>
              <p className="text-sm text-gray-400 mt-1">Pesquise em todo o portal de transparência</p>
            </div>
          )}

          {/* Unidades de Saúde */}
          {resultadosFiltrados.unidades.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-semibold text-gray-800">Unidades de Saúde</h3>
                <Badge variant="secondary">{resultadosFiltrados.unidades.length}</Badge>
              </div>
              <div className="space-y-2">
                {resultadosFiltrados.unidades.map(unidade => (
                  <div key={unidade.id} className="p-4 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{unidade.nome}</h4>
                        <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                          <MapPin className="w-3 h-3" />
                          <span>{unidade.endereco}</span>
                        </div>
                        {unidade.telefone && (
                          <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                            <Phone className="w-3 h-3" />
                            <span>{unidade.telefone}</span>
                          </div>
                        )}
                        {onNavigate && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleNavigateToAdmin("unidades")}
                              className="text-xs"
                            >
                              <Building2 className="w-3 h-3 mr-1" />
                              Gestão da Unidade
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleNavigateToAdmin("relatorios-medicamentos")}
                              className="text-xs"
                            >
                              <FileText className="w-3 h-3 mr-1" />
                              Relatório Medicamentos
                            </Button>
                          </div>
                        )}
                      </div>
                      <Badge className="bg-emerald-100 text-emerald-800 border-0">
                        {unidade.tipo}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Funcionários */}
          {resultadosFiltrados.funcionarios.length > 0 && (
          <div>
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">Funcionários</h3>
            <Badge variant="secondary">{resultadosFiltrados.funcionarios.length}</Badge>
          </div>
          <div className="space-y-2">
            {resultadosFiltrados.funcionarios.map(func => {
              const unidadeVinculada = unidades.find(u => u.id === func.unidade_id);
              const escalasDoMes = escalas.filter(e => {
                const dataEscala = new Date(e.data);
                const hoje = new Date();
                const inicioMes = startOfMonth(hoje);
                const fimMes = endOfMonth(hoje);
                return e.funcionario_id === func.id && 
                       dataEscala >= inicioMes && 
                       dataEscala <= fimMes;
              });

              return (
                <div key={func.id} className="p-4 border border-blue-100 rounded-lg hover:bg-blue-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{func.nome_completo}</h4>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge variant="outline" className="text-xs">{func.cargo}</Badge>
                        <Badge variant="outline" className="text-xs">{func.setor}</Badge>
                      </div>

                      {unidadeVinculada && (
                        <div className="flex items-center gap-1 mt-2 text-sm text-gray-600">
                          <Building2 className="w-3 h-3" />
                          <span>{unidadeVinculada.nome}</span>
                        </div>
                      )}

                      {escalasDoMes.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-blue-100">
                          <div className="flex items-center gap-1 text-xs text-gray-600 mb-1">
                            <Calendar className="w-3 h-3" />
                            <span className="font-semibold">Escalas do mês: {escalasDoMes.length}</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {escalasDoMes.slice(0, 5).map((escala, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {format(new Date(escala.data), 'dd/MM')} - {escala.turno}
                              </Badge>
                            ))}
                            {escalasDoMes.length > 5 && (
                              <Badge variant="secondary" className="text-xs">
                                +{escalasDoMes.length - 5}
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {onNavigate && (
                        <div className="flex gap-2 mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleNavigateToAdmin("funcionarios")}
                            className="text-xs"
                          >
                            <Users className="w-3 h-3 mr-1" />
                            Ver Perfil
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleNavigateToAdmin("escalas")}
                            className="text-xs"
                          >
                            <Calendar className="w-3 h-3 mr-1" />
                            Gestão de Escalas
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          </div>
          )}

          {/* Veículos */}
          {resultadosFiltrados.veiculos.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Car className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-gray-800">Frota</h3>
                <Badge variant="secondary">{resultadosFiltrados.veiculos.length}</Badge>
              </div>
              <div className="space-y-2">
                {resultadosFiltrados.veiculos.map(veiculo => (
                  <div key={veiculo.id} className="p-4 border border-purple-100 rounded-lg hover:bg-purple-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{veiculo.modelo}</h4>
                        <p className="text-sm text-gray-600 mt-1">Placa: {veiculo.placa}</p>
                        {onNavigate && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleNavigateToAdmin("veiculos")}
                            className="text-xs mt-2"
                          >
                            <Car className="w-3 h-3 mr-1" />
                            Gestão de Veículos
                          </Button>
                        )}
                      </div>
                      <Badge className="bg-purple-100 text-purple-800 border-0">
                        {veiculo.tipo}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Medicamentos */}
          {resultadosFiltrados.medicamentos.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Pill className="w-5 h-5 text-pink-600" />
                <h3 className="font-semibold text-gray-800">Medicamentos</h3>
                <Badge variant="secondary">{resultadosFiltrados.medicamentos.length}</Badge>
              </div>
              <div className="space-y-2">
                {resultadosFiltrados.medicamentos.map(med => (
                  <div key={med.id} className="p-4 border border-pink-100 rounded-lg hover:bg-pink-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{med.nome}</h4>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {med.principio_ativo && (
                            <Badge variant="outline" className="text-xs">{med.principio_ativo}</Badge>
                          )}
                          <Badge variant="outline" className="text-xs">{med.forma_farmaceutica}</Badge>
                          <Badge 
                            variant={med.estoque_atual === 0 ? "destructive" : med.estoque_atual <= (med.estoque_minimo || 0) ? "warning" : "secondary"}
                            className="text-xs"
                          >
                            Estoque: {med.estoque_atual || 0}
                          </Badge>
                        </div>
                        {onNavigate && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleNavigateToAdmin("medicamentos")}
                              className="text-xs"
                            >
                              <Pill className="w-3 h-3 mr-1" />
                              Gestão de Medicamentos
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleNavigateToAdmin("consulta-medicamentos")}
                              className="text-xs"
                            >
                              <Search className="w-3 h-3 mr-1" />
                              Consultar Histórico
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {totalResultados > 0 && (
          <div className="border-t pt-4 text-sm text-gray-500 text-center">
            {totalResultados} resultado{totalResultados !== 1 ? 's' : ''} encontrado{totalResultados !== 1 ? 's' : ''}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}