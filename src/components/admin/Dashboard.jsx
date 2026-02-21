import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Users, Car, Calendar, Pill, AlertTriangle, TrendingUp, MapPin, Wrench, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, differenceInDays } from "date-fns";

export default function Dashboard() {
  const [periodo, setPeriodo] = useState("mes");

  const { data: unidades = [], isLoading: loadingUnidades } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const { data: funcionarios = [], isLoading: loadingFuncionarios } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const { data: veiculos = [], isLoading: loadingVeiculos } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list(),
  });

  const { data: viagens = [], isLoading: loadingViagens } = useQuery({
    queryKey: ["viagens"],
    queryFn: () => base44.entities.ViagemVeiculo.list("-data", 200),
  });

  const { data: escalasSaude = [], isLoading: loadingEscalasSaude } = useQuery({
    queryKey: ["escalas-saude"],
    queryFn: () => base44.entities.EscalaSaude.list("-data", 500),
  });

  const { data: escalasMotorista = [], isLoading: loadingEscalasMotorista } = useQuery({
    queryKey: ["escalas-motorista"],
    queryFn: () => base44.entities.EscalaMotoristaGuarda.list("-data", 500),
  });

  const { data: medicamentos = [], isLoading: loadingMedicamentos } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.list(),
  });

  const { data: manutencoes = [], isLoading: loadingManutencoes } = useQuery({
    queryKey: ["manutencoes"],
    queryFn: () => base44.entities.ManutencaoVeiculo.list("-data_agendada", 100),
  });

  const periodoRange = useMemo(() => {
    const hoje = new Date();
    if (periodo === "mes") {
      return { start: startOfMonth(hoje), end: endOfMonth(hoje) };
    } else {
      return { start: startOfYear(hoje), end: endOfYear(hoje) };
    }
  }, [periodo]);

  const estatisticas = useMemo(() => {
    // Unidades
    const unidadesAtivas = unidades.filter(u => u.ativa).length;

    // Funcionários por setor
    const funcionariosPorSetor = funcionarios.reduce((acc, f) => {
      acc[f.setor] = (acc[f.setor] || 0) + 1;
      return acc;
    }, {});

    const funcionariosAtivos = funcionarios.filter(f => f.ativo).length;

    // Frota
    const veiculosAtivos = veiculos.filter(v => v.status === "ativo").length;
    const veiculosManutencao = veiculos.filter(v => v.status === "manutencao").length;
    const veiculosInativos = veiculos.filter(v => v.status === "inativo").length;

    // Viagens no período
    const viagensPeriodo = viagens.filter(v => {
      const dataViagem = new Date(v.data);
      return isWithinInterval(dataViagem, periodoRange);
    });

    const totalKmPeriodo = viagensPeriodo.reduce((sum, v) => sum + (v.km_rodados || 0), 0);
    const totalCombustivelPeriodo = viagensPeriodo.reduce((sum, v) => sum + (v.valor_abastecimento || 0), 0);

    // Escalas no período
    const escalasSaudePeriodo = escalasSaude.filter(e => {
      const dataEscala = new Date(e.data);
      return isWithinInterval(dataEscala, periodoRange);
    });

    const escalasMotoristaPeriodo = escalasMotorista.filter(e => {
      const dataEscala = new Date(e.data);
      return isWithinInterval(dataEscala, periodoRange);
    });

    const totalEscalasPeriodo = escalasSaudePeriodo.length + escalasMotoristaPeriodo.length;

    // Medicamentos
    const medicamentosAtivos = medicamentos.filter(m => m.ativo).length;
    const medicamentosEstoqueZerado = medicamentos.filter(m => m.ativo && m.estoque_atual === 0).length;
    const medicamentosEstoqueBaixo = medicamentos.filter(
      m => m.ativo && m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)
    ).length;

    return {
      unidadesAtivas,
      funcionariosAtivos,
      funcionariosPorSetor,
      veiculosAtivos,
      veiculosManutencao,
      veiculosInativos,
      viagensPeriodo: viagensPeriodo.length,
      totalKmPeriodo,
      totalCombustivelPeriodo,
      totalEscalasPeriodo,
      medicamentosAtivos,
      medicamentosEstoqueZerado,
      medicamentosEstoqueBaixo,
    };
  }, [unidades, funcionarios, veiculos, viagens, escalasSaude, escalasMotorista, medicamentos, periodoRange]);

  const dadosSetores = useMemo(() => {
    const setorLabels = {
      enfermagem: "Enfermagem",
      medico: "Médico",
      tecnico_enfermagem: "Téc. Enfermagem",
      farmacia: "Farmácia",
      administrativo: "Administrativo",
      motorista: "Motorista",
      guarda: "Guarda",
      acs: "ACS",
      ace: "ACE",
      limpeza: "Limpeza",
      manutencao: "Manutenção",
      saude_bucal: "Saúde Bucal",
      laboratorio: "Laboratório",
    };

    return Object.entries(estatisticas.funcionariosPorSetor)
      .map(([setor, quantidade]) => ({
        setor: setorLabels[setor] || setor,
        quantidade,
      }))
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 8);
  }, [estatisticas.funcionariosPorSetor]);

  const dadosFrota = useMemo(() => [
    { nome: "Ativos", valor: estatisticas.veiculosAtivos, cor: "#22c55e" },
    { nome: "Manutenção", valor: estatisticas.veiculosManutencao, cor: "#f59e0b" },
    { nome: "Inativos", valor: estatisticas.veiculosInativos, cor: "#6b7280" },
  ], [estatisticas]);

  if (loadingUnidades || loadingFuncionarios || loadingVeiculos || loadingViagens || loadingEscalasSaude || loadingEscalasMotorista || loadingMedicamentos || loadingManutencoes) {
    return <Skeleton className="h-screen w-full" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Dashboard Geral</h2>
          <p className="text-gray-600">Visão consolidada de todos os módulos</p>
        </div>
        <div className="w-48">
          <Select value={periodo} onValueChange={setPeriodo}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mes">Mês Atual</SelectItem>
              <SelectItem value="ano">Ano Atual</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Unidades Ativas</p>
                <p className="text-3xl font-bold mt-2">{estatisticas.unidadesAtivas}</p>
              </div>
              <Building2 className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Funcionários Ativos</p>
                <p className="text-3xl font-bold mt-2">{estatisticas.funcionariosAtivos}</p>
              </div>
              <Users className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Veículos Ativos</p>
                <p className="text-3xl font-bold mt-2">{estatisticas.veiculosAtivos}</p>
                <p className="text-xs text-purple-200 mt-1">{estatisticas.veiculosManutencao} em manutenção</p>
              </div>
              <Car className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Escalas ({periodo === "mes" ? "Mês" : "Ano"})</p>
                <p className="text-3xl font-bold mt-2">{estatisticas.totalEscalasPeriodo}</p>
              </div>
              <Calendar className="w-12 h-12 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Funcionários por Setor</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dadosSetores}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="setor" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantidade" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status da Frota</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dadosFrota}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ nome, valor }) => `${nome}: ${valor}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="valor"
                >
                  {dadosFrota.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cor} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="w-5 h-5" />
              Status da Frota
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {veiculos.map((veiculo) => {
                const hoje = new Date();
                const alertaLicenciamento = veiculo.data_vencimento_licenciamento && 
                  differenceInDays(new Date(veiculo.data_vencimento_licenciamento), hoje) <= 30;
                const alertaSeguro = veiculo.data_vencimento_seguro && 
                  differenceInDays(new Date(veiculo.data_vencimento_seguro), hoje) <= 30;
                const temAlerta = alertaLicenciamento || alertaSeguro;

                return (
                  <div key={veiculo.id} className={`p-3 rounded-lg border ${
                    temAlerta ? 'bg-red-50 border-red-200' : 
                    veiculo.status === 'ativo' ? 'bg-green-50 border-green-200' : 
                    veiculo.status === 'manutencao' ? 'bg-yellow-50 border-yellow-200' : 
                    'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{veiculo.placa}</p>
                        <p className="text-xs text-gray-600">{veiculo.modelo}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={
                          veiculo.status === 'ativo' ? 'success' :
                          veiculo.status === 'manutencao' ? 'default' : 'secondary'
                        } className="text-xs">
                          {veiculo.status}
                        </Badge>
                        {temAlerta && (
                          <div className="flex items-center gap-1 mt-1 text-red-600">
                            <AlertTriangle className="w-3 h-3" />
                            <span className="text-xs">Doc. vencendo</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5" />
              Manutenções ({periodo === "mes" ? "Mês" : "Ano"})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Agendadas</p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {manutencoes.filter(m => m.status === "agendada").length}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-yellow-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Em Andamento</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {manutencoes.filter(m => m.status === "em_andamento").length}
                  </p>
                </div>
                <Wrench className="w-8 h-8 text-blue-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Concluídas</p>
                  <p className="text-2xl font-bold text-green-700">
                    {manutencoes.filter(m => m.status === "concluida" && isWithinInterval(new Date(m.data_conclusao || m.data_agendada), periodoRange)).length}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Viagens ({periodo === "mes" ? "Mês" : "Ano"})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Total de Viagens</p>
                  <p className="text-2xl font-bold text-blue-700">{estatisticas.viagensPeriodo}</p>
                </div>
                <Car className="w-8 h-8 text-blue-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">KM Rodados</p>
                  <p className="text-2xl font-bold text-green-700">{estatisticas.totalKmPeriodo.toLocaleString()}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Gasto com Combustível</p>
                  <p className="text-2xl font-bold text-orange-700">
                    R$ {estatisticas.totalCombustivelPeriodo.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <Pill className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>


          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Total de Medicamentos</p>
                  <p className="text-2xl font-bold text-green-700">{estatisticas.medicamentosAtivos}</p>
                </div>
                <Badge className="bg-green-600 text-white">Ativo</Badge>
              </div>
              {estatisticas.medicamentosEstoqueZerado > 0 && (
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                  <div>
                    <p className="text-sm text-gray-600">Estoque Zerado</p>
                    <p className="text-2xl font-bold text-red-700">{estatisticas.medicamentosEstoqueZerado}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
              )}
              {estatisticas.medicamentosEstoqueBaixo > 0 && (
                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div>
                    <p className="text-sm text-gray-600">Estoque Baixo</p>
                    <p className="text-2xl font-bold text-orange-700">{estatisticas.medicamentosEstoqueBaixo}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-orange-600" />
                </div>
              )}
              {estatisticas.medicamentosEstoqueZerado === 0 && estatisticas.medicamentosEstoqueBaixo === 0 && (
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <p className="text-green-700 font-medium">✓ Todos os estoques normalizados</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Pill className="w-5 h-5" />
              Estoque de Medicamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Total de Medicamentos</p>
                  <p className="text-2xl font-bold text-green-700">{estatisticas.medicamentosAtivos}</p>
                </div>
                <Badge className="bg-green-600 text-white">Ativo</Badge>
              </div>
              {estatisticas.medicamentosEstoqueZerado > 0 && (
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                  <div>
                    <p className="text-sm text-gray-600">Estoque Zerado</p>
                    <p className="text-2xl font-bold text-red-700">{estatisticas.medicamentosEstoqueZerado}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
              )}
              {estatisticas.medicamentosEstoqueBaixo > 0 && (
                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div>
                    <p className="text-sm text-gray-600">Estoque Baixo</p>
                    <p className="text-2xl font-bold text-orange-700">{estatisticas.medicamentosEstoqueBaixo}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-orange-600" />
                </div>
              )}
              {estatisticas.medicamentosEstoqueZerado === 0 && estatisticas.medicamentosEstoqueBaixo === 0 && (
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <p className="text-green-700 font-medium">✓ Todos os estoques normalizados</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Alertas de Documentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {veiculos
                .filter(v => {
                  const hoje = new Date();
                  const alertaLic = v.data_vencimento_licenciamento && differenceInDays(new Date(v.data_vencimento_licenciamento), hoje) <= 30;
                  const alertaSeg = v.data_vencimento_seguro && differenceInDays(new Date(v.data_vencimento_seguro), hoje) <= 30;
                  return alertaLic || alertaSeg;
                })
                .map(veiculo => {
                  const hoje = new Date();
                  const diasLic = veiculo.data_vencimento_licenciamento ? differenceInDays(new Date(veiculo.data_vencimento_licenciamento), hoje) : null;
                  const diasSeg = veiculo.data_vencimento_seguro ? differenceInDays(new Date(veiculo.data_vencimento_seguro), hoje) : null;

                  return (
                    <div key={veiculo.id} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-sm">{veiculo.placa} - {veiculo.modelo}</p>
                          {diasLic !== null && diasLic <= 30 && (
                            <p className="text-xs text-red-700">
                              Licenciamento {diasLic <= 0 ? 'vencido' : `vence em ${diasLic} dias`}
                            </p>
                          )}
                          {diasSeg !== null && diasSeg <= 30 && (
                            <p className="text-xs text-red-700">
                              Seguro {diasSeg <= 0 ? 'vencido' : `vence em ${diasSeg} dias`}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              {veiculos.filter(v => {
                const hoje = new Date();
                const alertaLic = v.data_vencimento_licenciamento && differenceInDays(new Date(v.data_vencimento_licenciamento), hoje) <= 30;
                const alertaSeg = v.data_vencimento_seguro && differenceInDays(new Date(v.data_vencimento_seguro), hoje) <= 30;
                return alertaLic || alertaSeg;
              }).length === 0 && (
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <p className="text-green-700 font-medium">✓ Todos os documentos em dia</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}