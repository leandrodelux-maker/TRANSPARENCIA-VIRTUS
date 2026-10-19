import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Users, Car, Calendar, Pill, AlertTriangle, TrendingUp, MapPin, Wrench, FileText, PackageCheck, PackageX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, differenceInDays } from "date-fns";
import StatCard from "./ui/StatCard";
import GraficoEstoqueCritico from "./dashboard/GraficoEstoqueCritico";
import GraficoAtendimentosMensais from "./dashboard/GraficoAtendimentosMensais";

const CHART_COLORS = ["#16a34a", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#14b8a6", "#6366f1", "#94a3b8"];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-sm">
      {label && <p className="font-medium text-gray-900 mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx} className="text-gray-600">
          <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: entry.color || entry.payload?.cor }} />
          {entry.name}: <span className="font-semibold text-gray-900">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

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
    const unidadesAtivas = unidades.filter(u => u.ativa).length;

    const funcionariosPorSetor = funcionarios.reduce((acc, f) => {
      acc[f.setor] = (acc[f.setor] || 0) + 1;
      return acc;
    }, {});

    const funcionariosAtivos = funcionarios.filter(f => f.ativo).length;

    const veiculosAtivos = veiculos.filter(v => v.status === "ativo").length;
    const veiculosManutencao = veiculos.filter(v => v.status === "manutencao").length;
    const veiculosInativos = veiculos.filter(v => v.status === "inativo").length;

    const viagensPeriodo = viagens.filter(v => {
      const dataViagem = new Date(v.data);
      return isWithinInterval(dataViagem, periodoRange);
    });

    const totalKmPeriodo = viagensPeriodo.reduce((sum, v) => sum + (v.km_rodados || 0), 0);
    const totalCombustivelPeriodo = viagensPeriodo.reduce((sum, v) => sum + (v.valor_abastecimento || 0), 0);

    const escalasSaudePeriodo = escalasSaude.filter(e => {
      const dataEscala = new Date(e.data);
      return isWithinInterval(dataEscala, periodoRange);
    });

    const escalasMotoristaPeriodo = escalasMotorista.filter(e => {
      const dataEscala = new Date(e.data);
      return isWithinInterval(dataEscala, periodoRange);
    });

    const totalEscalasPeriodo = escalasSaudePeriodo.length + escalasMotoristaPeriodo.length;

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
    { nome: "Ativos", valor: estatisticas.veiculosAtivos, cor: "#16a34a" },
    { nome: "Manutenção", valor: estatisticas.veiculosManutencao, cor: "#f59e0b" },
    { nome: "Inativos", valor: estatisticas.veiculosInativos, cor: "#94a3b8" },
  ], [estatisticas]);

  if (loadingUnidades || loadingFuncionarios || loadingVeiculos || loadingViagens || loadingEscalasSaude || loadingEscalasMotorista || loadingMedicamentos || loadingManutencoes) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Dashboard Geral</h2>
          <p className="text-sm text-gray-500 mt-1">Visão consolidada de todos os módulos</p>
        </div>
        <div className="w-44">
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

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Building2} title="Unidades Ativas" value={estatisticas.unidadesAtivas} subtitle="Unidades de saúde cadastradas" color="green" />
        <StatCard icon={Users} title="Funcionários Ativos" value={estatisticas.funcionariosAtivos} subtitle="Servidores no ativo" color="blue" />
        <StatCard icon={Car} title="Veículos Ativos" value={estatisticas.veiculosAtivos} subtitle={`${estatisticas.veiculosManutencao} em manutenção`} color="purple" />
        <StatCard icon={Calendar} title={`Escalas (${periodo === "mes" ? "Mês" : "Ano"})`} value={estatisticas.totalEscalasPeriodo} subtitle="Plantões e escalas" color="orange" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Funcionários por Setor</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dadosSetores} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="setor" angle={-35} textAnchor="end" height={80} tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="quantidade" name="Funcionários" fill="#16a34a" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Status da Frota</CardTitle>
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
                  outerRadius={90}
                  innerRadius={45}
                  fill="#8884d8"
                  dataKey="valor"
                  tick={{ fontSize: 11 }}
                >
                  {dadosFrota.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cor} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Medicamentos e Atendimentos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GraficoEstoqueCritico />
        <GraficoAtendimentosMensais />
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Car className="w-4 h-4 text-gray-500" />
              Status da Frota
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {veiculos.map((veiculo) => {
                const hoje = new Date();
                const alertaLicenciamento = veiculo.data_vencimento_licenciamento &&
                  differenceInDays(new Date(veiculo.data_vencimento_licenciamento), hoje) <= 30;
                const alertaSeguro = veiculo.data_vencimento_seguro &&
                  differenceInDays(new Date(veiculo.data_vencimento_seguro), hoje) <= 30;
                const temAlerta = alertaLicenciamento || alertaSeguro;

                return (
                  <div key={veiculo.id} className={`flex items-center justify-between p-3 rounded-lg border ${
                    temAlerta ? 'bg-red-50 border-red-200' :
                    veiculo.status === 'ativo' ? 'bg-green-50 border-green-100' :
                    veiculo.status === 'manutencao' ? 'bg-orange-50 border-orange-100' :
                    'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-gray-900">{veiculo.placa}</p>
                      <p className="text-xs text-gray-500 truncate">{veiculo.modelo}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={
                        veiculo.status === 'ativo' ? 'default' :
                        veiculo.status === 'manutencao' ? 'secondary' : 'outline'
                      } className="text-xs">
                        {veiculo.status}
                      </Badge>
                      {temAlerta && (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-gray-500" />
              Manutenções ({periodo === "mes" ? "Mês" : "Ano"})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-100">
                <div>
                  <p className="text-xs text-gray-500">Agendadas</p>
                  <p className="text-xl font-bold text-orange-700">
                    {manutencoes.filter(m => m.status === "agendada").length}
                  </p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100">
                  <Calendar className="w-4 h-4 text-orange-600" />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-100">
                <div>
                  <p className="text-xs text-gray-500">Em Andamento</p>
                  <p className="text-xl font-bold text-blue-700">
                    {manutencoes.filter(m => m.status === "em_andamento").length}
                  </p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100">
                  <Wrench className="w-4 h-4 text-blue-600" />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
                <div>
                  <p className="text-xs text-gray-500">Concluídas</p>
                  <p className="text-xl font-bold text-green-700">
                    {manutencoes.filter(m => m.status === "concluida" && isWithinInterval(new Date(m.data_conclusao || m.data_agendada), periodoRange)).length}
                  </p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              Viagens ({periodo === "mes" ? "Mês" : "Ano"})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-100">
                <div>
                  <p className="text-xs text-gray-500">Total de Viagens</p>
                  <p className="text-xl font-bold text-blue-700">{estatisticas.viagensPeriodo}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100">
                  <MapPin className="w-4 h-4 text-blue-600" />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
                <div>
                  <p className="text-xs text-gray-500">KM Rodados</p>
                  <p className="text-xl font-bold text-green-700">{estatisticas.totalKmPeriodo.toLocaleString()}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-100">
                <div>
                  <p className="text-xs text-gray-500">Gasto com Combustível</p>
                  <p className="text-xl font-bold text-orange-700">
                    R$ {estatisticas.totalCombustivelPeriodo.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100">
                  <Pill className="w-4 h-4 text-orange-600" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Pill className="w-4 h-4 text-gray-500" />
              Estoque de Medicamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
                <div>
                  <p className="text-xs text-gray-500">Total de Medicamentos</p>
                  <p className="text-xl font-bold text-green-700">{estatisticas.medicamentosAtivos}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100">
                  <PackageCheck className="w-4 h-4 text-green-600" />
                </div>
              </div>
              {estatisticas.medicamentosEstoqueZerado > 0 && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200">
                  <div>
                    <p className="text-xs text-gray-500">Estoque Zerado</p>
                    <p className="text-xl font-bold text-red-700">{estatisticas.medicamentosEstoqueZerado}</p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100">
                    <PackageX className="w-4 h-4 text-red-600" />
                  </div>
                </div>
              )}
              {estatisticas.medicamentosEstoqueBaixo > 0 && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-200">
                  <div>
                    <p className="text-xs text-gray-500">Estoque Baixo</p>
                    <p className="text-xl font-bold text-orange-700">{estatisticas.medicamentosEstoqueBaixo}</p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100">
                    <AlertTriangle className="w-4 h-4 text-orange-600" />
                  </div>
                </div>
              )}
              {estatisticas.medicamentosEstoqueZerado === 0 && estatisticas.medicamentosEstoqueBaixo === 0 && (
                <div className="p-3 rounded-lg bg-green-50 border border-green-100 text-center">
                  <p className="text-sm text-green-700 font-medium flex items-center justify-center gap-2">
                    <PackageCheck className="w-4 h-4" /> Todos os estoques normalizados
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <FileText className="w-4 h-4 text-gray-500" />
              Alertas de Documentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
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
                        <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-gray-900">{veiculo.placa} - {veiculo.modelo}</p>
                          {diasLic !== null && diasLic <= 30 && (
                            <p className="text-xs text-red-600">
                              Licenciamento {diasLic <= 0 ? 'vencido' : `vence em ${diasLic} dias`}
                            </p>
                          )}
                          {diasSeg !== null && diasSeg <= 30 && (
                            <p className="text-xs text-red-600">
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
                <div className="p-3 rounded-lg bg-green-50 border border-green-100 text-center">
                  <p className="text-sm text-green-700 font-medium flex items-center justify-center gap-2">
                    <PackageCheck className="w-4 h-4" /> Todos os documentos em dia
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}