import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Package, TrendingUp, TrendingDown, RefreshCw, AlertTriangle, Calendar, User } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ConsultaMedicamentos() {
  const [termoPesquisa, setTermoPesquisa] = useState("");
  const [medicamentoSelecionado, setMedicamentoSelecionado] = useState(null);

  // Buscar todos os medicamentos
  const { data: medicamentos = [], isLoading } = useQuery({
    queryKey: ['medicamentos'],
    queryFn: () => base44.entities.Medicamento.list(),
  });

  // Buscar histórico do medicamento selecionado
  const { data: historico = [] } = useQuery({
    queryKey: ['movimentacoes', medicamentoSelecionado?.id],
    queryFn: () => base44.entities.MovimentacaoMedicamento.filter({ 
      medicamento_id: medicamentoSelecionado.id 
    }, '-data_movimentacao'),
    enabled: !!medicamentoSelecionado,
  });

  // Buscar unidades para mostrar nomes
  const { data: unidades = [] } = useQuery({
    queryKey: ['unidades'],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  // Buscar funcionários para mostrar nomes
  const { data: funcionarios = [] } = useQuery({
    queryKey: ['funcionarios'],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const getUnidadeNome = (id) => {
    const unidade = unidades.find(u => u.id === id);
    return unidade?.nome || "N/A";
  };

  const getFuncionarioNome = (id) => {
    const func = funcionarios.find(f => f.id === id);
    return func?.nome_completo || "N/A";
  };

  // Filtrar medicamentos
  const medicamentosFiltrados = medicamentos.filter(med => 
    med.nome?.toLowerCase().includes(termoPesquisa.toLowerCase()) ||
    med.principio_ativo?.toLowerCase().includes(termoPesquisa.toLowerCase())
  );

  const getTipoIcon = (tipo) => {
    switch(tipo) {
      case 'entrada': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'saida': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'dispensacao': return <Package className="w-4 h-4 text-blue-600" />;
      case 'ajuste': return <RefreshCw className="w-4 h-4 text-orange-600" />;
      default: return null;
    }
  };

  const getTipoBadgeColor = (tipo) => {
    switch(tipo) {
      case 'entrada': return 'bg-green-100 text-green-800';
      case 'saida': return 'bg-red-100 text-red-800';
      case 'dispensacao': return 'bg-blue-100 text-blue-800';
      case 'ajuste': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusEstoque = (med) => {
    if (!med.estoque_minimo) return null;
    if (med.estoque_atual <= med.estoque_minimo) {
      return { label: 'Estoque Baixo', color: 'bg-red-100 text-red-800' };
    }
    if (med.estoque_atual <= med.estoque_minimo * 1.5) {
      return { label: 'Atenção', color: 'bg-yellow-100 text-yellow-800' };
    }
    return { label: 'Normal', color: 'bg-green-100 text-green-800' };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Consulta de Medicamentos</h2>
        <p className="text-gray-600">Pesquise medicamentos e visualize estoque e histórico de movimentações</p>
      </div>

      {/* Pesquisa */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Pesquisar por nome ou princípio ativo..."
              value={termoPesquisa}
              onChange={(e) => setTermoPesquisa(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de Medicamentos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Medicamentos ({medicamentosFiltrados.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {isLoading ? (
                <p className="text-gray-500 text-center py-8">Carregando...</p>
              ) : medicamentosFiltrados.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nenhum medicamento encontrado</p>
              ) : (
                medicamentosFiltrados.map(med => {
                  const status = getStatusEstoque(med);
                  return (
                    <div
                      key={med.id}
                      onClick={() => setMedicamentoSelecionado(med)}
                      className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        medicamentoSelecionado?.id === med.id ? 'border-green-600 bg-green-50' : 'hover:border-green-400'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{med.nome}</h3>
                          {med.principio_ativo && (
                            <p className="text-sm text-gray-600">{med.principio_ativo}</p>
                          )}
                        </div>
                        {status && (
                          <Badge className={status.color}>
                            {status.label}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Estoque:</span>
                          <span className="font-bold ml-1">{med.estoque_atual || 0}</span>
                          <span className="text-gray-500 ml-1">{med.unidade_medida}</span>
                        </div>
                        {med.dosagem && (
                          <div>
                            <span className="text-gray-600">Dosagem:</span>
                            <span className="ml-1">{med.dosagem}</span>
                          </div>
                        )}
                      </div>

                      {med.validade && (
                        <div className="mt-2 flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-3 h-3" />
                          Validade: {format(new Date(med.validade), 'dd/MM/yyyy', { locale: ptBR })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Detalhes e Histórico */}
        <div className="space-y-6">
          {medicamentoSelecionado ? (
            <>
              {/* Detalhes do Medicamento */}
              <Card>
                <CardHeader>
                  <CardTitle>Detalhes do Medicamento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Nome</p>
                    <p className="font-semibold">{medicamentoSelecionado.nome}</p>
                  </div>
                  
                  {medicamentoSelecionado.principio_ativo && (
                    <div>
                      <p className="text-sm text-gray-600">Princípio Ativo</p>
                      <p className="font-semibold">{medicamentoSelecionado.principio_ativo}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Forma Farmacêutica</p>
                      <p className="font-semibold capitalize">{medicamentoSelecionado.forma_farmaceutica}</p>
                    </div>
                    {medicamentoSelecionado.dosagem && (
                      <div>
                        <p className="text-sm text-gray-600">Dosagem</p>
                        <p className="font-semibold">{medicamentoSelecionado.dosagem}</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Estoque Atual</p>
                      <p className="font-semibold text-2xl text-green-600">
                        {medicamentoSelecionado.estoque_atual || 0}
                      </p>
                      <p className="text-xs text-gray-500">{medicamentoSelecionado.unidade_medida}</p>
                    </div>
                    {medicamentoSelecionado.estoque_minimo && (
                      <div>
                        <p className="text-sm text-gray-600">Estoque Mínimo</p>
                        <p className="font-semibold text-2xl text-orange-600">
                          {medicamentoSelecionado.estoque_minimo}
                        </p>
                        <p className="text-xs text-gray-500">{medicamentoSelecionado.unidade_medida}</p>
                      </div>
                    )}
                  </div>

                  {medicamentoSelecionado.lote && (
                    <div>
                      <p className="text-sm text-gray-600">Lote</p>
                      <p className="font-semibold">{medicamentoSelecionado.lote}</p>
                    </div>
                  )}

                  {medicamentoSelecionado.validade && (
                    <div>
                      <p className="text-sm text-gray-600">Validade</p>
                      <p className="font-semibold">
                        {format(new Date(medicamentoSelecionado.validade), 'dd/MM/yyyy', { locale: ptBR })}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Histórico de Movimentações */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RefreshCw className="w-5 h-5" />
                    Histórico de Movimentações ({historico.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="max-h-[400px] overflow-y-auto">
                    {historico.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">Nenhuma movimentação registrada</p>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead className="text-right">Qtd</TableHead>
                            <TableHead>Detalhes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {historico.map(mov => (
                            <TableRow key={mov.id}>
                              <TableCell className="text-sm">
                                {format(new Date(mov.data_movimentacao), 'dd/MM/yy', { locale: ptBR })}
                              </TableCell>
                              <TableCell>
                                <Badge className={getTipoBadgeColor(mov.tipo_movimentacao)}>
                                  <div className="flex items-center gap-1">
                                    {getTipoIcon(mov.tipo_movimentacao)}
                                    {mov.tipo_movimentacao}
                                  </div>
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right font-semibold">
                                {mov.tipo_movimentacao === 'entrada' ? '+' : '-'}{mov.quantidade}
                              </TableCell>
                              <TableCell className="text-sm">
                                {mov.unidade_id && (
                                  <div className="text-gray-600">
                                    {getUnidadeNome(mov.unidade_id)}
                                  </div>
                                )}
                                {mov.funcionario_responsavel_id && (
                                  <div className="text-xs text-gray-500 flex items-center gap-1">
                                    <User className="w-3 h-3" />
                                    {getFuncionarioNome(mov.funcionario_responsavel_id)}
                                  </div>
                                )}
                                {mov.observacoes && (
                                  <div className="text-xs text-gray-500 italic mt-1">
                                    {mov.observacoes}
                                  </div>
                                )}
                                {mov.numero_atendimentos && (
                                  <div className="text-xs text-gray-500">
                                    {mov.numero_atendimentos} atendimento(s)
                                  </div>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-16">
                <div className="text-center text-gray-500">
                  <Package className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>Selecione um medicamento para ver os detalhes e histórico</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}