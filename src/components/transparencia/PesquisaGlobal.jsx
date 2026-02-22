import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Building2, Users, Car, Pill, Calendar, X, MapPin, Phone, Stethoscope, Clock } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function PesquisaGlobal({ isOpen, onClose }) {
  const [termoPesquisa, setTermoPesquisa] = useState("");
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

  useEffect(() => {
    if (!termoPesquisa || termoPesquisa.length < 2) {
      setResultados({ unidades: [], funcionarios: [], veiculos: [], medicamentos: [], escalas: [] });
      return;
    }

    const termo = termoPesquisa.toLowerCase();

    const unidadesFiltradas = unidades.filter(u => 
      u.nome?.toLowerCase().includes(termo) ||
      u.endereco?.toLowerCase().includes(termo) ||
      u.bairro?.toLowerCase().includes(termo) ||
      u.tipo?.toLowerCase().includes(termo)
    ).slice(0, 5);

    const funcionariosFiltrados = funcionarios.filter(f =>
      f.nome_completo?.toLowerCase().includes(termo) ||
      f.cargo?.toLowerCase().includes(termo) ||
      f.setor?.toLowerCase().includes(termo)
    ).slice(0, 5);

    const veiculosFiltrados = veiculos.filter(v =>
      v.placa?.toLowerCase().includes(termo) ||
      v.modelo?.toLowerCase().includes(termo) ||
      v.tipo?.toLowerCase().includes(termo)
    ).slice(0, 5);

    const medicamentosFiltrados = medicamentos.filter(m =>
      m.nome?.toLowerCase().includes(termo) ||
      m.principio_ativo?.toLowerCase().includes(termo) ||
      m.forma_farmaceutica?.toLowerCase().includes(termo)
    ).slice(0, 5);

    setResultados({
      unidades: unidadesFiltradas,
      funcionarios: funcionariosFiltrados,
      veiculos: veiculosFiltrados,
      medicamentos: medicamentosFiltrados,
      escalas: []
    });
  }, [termoPesquisa, unidades, funcionarios, veiculos, medicamentos]);

  const totalResultados = Object.values(resultados).reduce((acc, arr) => acc + arr.length, 0);
  const isLoading = loadingUnidades || loadingFuncionarios || loadingVeiculos || loadingMedicamentos;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-emerald-600" />
            Pesquisar no Portal
          </DialogTitle>
        </DialogHeader>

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
          {resultados.unidades.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-semibold text-gray-800">Unidades de Saúde</h3>
                <Badge variant="secondary">{resultados.unidades.length}</Badge>
              </div>
              <div className="space-y-2">
                {resultados.unidades.map(unidade => (
                  <div key={unidade.id} className="p-4 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer">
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
          {resultados.funcionarios.length > 0 && (
          <div>
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">Funcionários</h3>
            <Badge variant="secondary">{resultados.funcionarios.length}</Badge>
          </div>
          <div className="space-y-2">
            {resultados.funcionarios.map(func => {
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
                <div key={func.id} className="p-4 border border-blue-100 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer">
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
                </div>
              );
            })}
          </div>
          </div>
          )}

          {/* Veículos */}
          {resultados.veiculos.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Car className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-gray-800">Frota</h3>
                <Badge variant="secondary">{resultados.veiculos.length}</Badge>
              </div>
              <div className="space-y-2">
                {resultados.veiculos.map(veiculo => (
                  <div key={veiculo.id} className="p-4 border border-purple-100 rounded-lg hover:bg-purple-50 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{veiculo.modelo}</h4>
                        <p className="text-sm text-gray-600 mt-1">Placa: {veiculo.placa}</p>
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
          {resultados.medicamentos.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Pill className="w-5 h-5 text-pink-600" />
                <h3 className="font-semibold text-gray-800">Medicamentos</h3>
                <Badge variant="secondary">{resultados.medicamentos.length}</Badge>
              </div>
              <div className="space-y-2">
                {resultados.medicamentos.map(med => (
                  <div key={med.id} className="p-4 border border-pink-100 rounded-lg hover:bg-pink-50 transition-colors cursor-pointer">
                    <h4 className="font-medium text-gray-900">{med.nome}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      {med.principio_ativo && (
                        <Badge variant="outline" className="text-xs">{med.principio_ativo}</Badge>
                      )}
                      <Badge variant="outline" className="text-xs">{med.forma_farmaceutica}</Badge>
                      <span className="text-sm text-gray-600">
                        Estoque: {med.estoque_atual || 0}
                      </span>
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