import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Users, Car, Calendar, Building2, Pill, Package, TrendingDown, AlertCircle, CheckCircle2, ArrowRight, Activity } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import HeroInstitucional from "./home/HeroInstitucional";
import EscalasHojeResumo from "./home/EscalasHojeResumo";
import TransparenciaDestaque from "./home/TransparenciaDestaque";
import { buscarMedicamentosFarmacia } from "@/lib/farmaciaApi";

const CORES_GRAFICO = ["#16a34a", "#f59e0b", "#ef4444"];

const COR_MAP = {
  blue: "bg-blue-50 text-blue-600",
  purple: "bg-purple-50 text-purple-600",
  orange: "bg-orange-50 text-orange-600",
  green: "bg-green-50 text-green-600",
  teal: "bg-teal-50 text-teal-600",
  red: "bg-red-50 text-red-600",
};

const ATALHOS = [
  { tab: "funcionarios", icon: Users, titulo: "Funcionários", descricao: "Conheça os profissionais e servidores da Secretaria de Saúde.", cor: "blue" },
  { tab: "escalas", icon: Calendar, titulo: "Escalas", descricao: "Consulte escalas e horários dos profissionais.", cor: "purple" },
  { tab: "frota", icon: Car, titulo: "Frota", descricao: "Consulte os veículos utilizados pela Secretaria Municipal de Saúde.", cor: "orange" },
  { tab: "medicamentos", icon: Pill, titulo: "Medicamentos", descricao: "Consulte em tempo real a disponibilidade dos medicamentos da Farmácia Básica.", cor: "green" },
  { tab: "unidades", icon: Building2, titulo: "Unidades", descricao: "Conheça as unidades e serviços de saúde.", cor: "teal" },
];

function IndicatorCard({ icon: Icon, label, value, color, onClick, loading }) {
  if (loading) return <Skeleton className="h-28 rounded-2xl" />;
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4 text-left hover:border-institucional/40 transition-colors cursor-pointer w-full focus-visible:ring-2 focus-visible:ring-institucional"
    >
      <div className={`p-3 rounded-xl flex-shrink-0 ${COR_MAP[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 truncate">{label}</p>
        <p className="text-xl sm:text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </button>
  );
}

export default function DashboardTransparencia({ config = {}, onNavigate }) {
  const { data: funcionarios = [], isLoading: loadingFunc } = useQuery({
    queryKey: ["funcionarios-ativos"],
    queryFn: () => base44.entities.Funcionario.filter({ ativo: true }),
  });

  const { data: veiculos = [], isLoading: loadingVeic } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list(),
  });

  const { data: escalasSaude = [], isLoading: loadingEscSaude } = useQuery({
    queryKey: ["escalas-saude"],
    queryFn: () => base44.entities.EscalaSaude.list("-data", 500),
  });

  const { data: escalasMotorista = [], isLoading: loadingEscMot } = useQuery({
    queryKey: ["escalas-motorista"],
    queryFn: () => base44.entities.EscalaMotoristaGuarda.list("-data", 500),
  });

  const { data: medicamentos = [], isLoading: loadingMeds } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }),
  });

  const { data: unidades = [], isLoading: loadingUnid } = useQuery({
    queryKey: ["unidades-ativas"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }, "-created_date"),
  });

  const loadingGeral = loadingFunc || loadingVeic || loadingEscSaude || loadingEscMot || loadingUnid;

  const indicadores = useMemo(() => ({
    funcionariosAtivos: funcionarios.length,
    veiculosDisponiveis: veiculos.filter(v => v.status === "ativo").length,
    veiculosTotal: veiculos.length,
    escalasTotal: escalasSaude.length + escalasMotorista.length,
    unidadesTotal: unidades.length,
  }), [funcionarios, veiculos, escalasSaude, escalasMotorista, unidades]);

  const { data: resumoApi, isLoading: loadingResumo } = useQuery({
    queryKey: ["farmacia-resumo"],
    queryFn: () => buscarMedicamentosFarmacia({ porPagina: 1 }).then(r => r.resumo),
  });

  const farmacia = {
    total: resumoApi?.total ?? 0,
    disponiveis: resumoApi?.disponivel ?? 0,
    baixo: resumoApi?.baixo ?? 0,
    zerado: resumoApi?.indisponivel ?? 0,
  };

  const dadosGrafico = useMemo(() => ([
    { name: "Disponíveis", value: farmacia.disponiveis },
    { name: "Estoque Baixo", value: farmacia.baixo },
    { name: "Estoque Zerado", value: farmacia.zerado },
  ]), [farmacia]);

  const ultimaAtualizacao = useMemo(() => {
    const todasDatas = [
      ...funcionarios, ...veiculos, ...escalasSaude, ...escalasMotorista, ...medicamentos, ...unidades
    ]
      .map(r => r.updated_date || r.created_date)
      .filter(Boolean)
      .map(d => new Date(d))
      .filter(d => !isNaN(d));
    if (todasDatas.length === 0) return null;
    return new Date(Math.max(...todasDatas.map(d => d.getTime())));
  }, [funcionarios, veiculos, escalasSaude, escalasMotorista, medicamentos, unidades]);

  return (
    <div className="space-y-10">
      <HeroInstitucional onNavigate={onNavigate} />
      <EscalasHojeResumo onNavigate={onNavigate} />

      {/* Indicadores gerais */}
      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Indicadores da rede</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <IndicatorCard
            icon={Users}
            label="Funcionários em atividade"
            value={indicadores.funcionariosAtivos}
            color="blue"
            onClick={() => onNavigate?.("funcionarios")}
            loading={loadingGeral}
          />
          <IndicatorCard
            icon={Car}
            label="Veículos disponíveis"
            value={indicadores.veiculosDisponiveis}
            color="orange"
            onClick={() => onNavigate?.("frota")}
            loading={loadingGeral}
          />
          <IndicatorCard
            icon={Calendar}
            label="Escalas cadastradas"
            value={indicadores.escalasTotal}
            color="purple"
            onClick={() => onNavigate?.("escalas")}
            loading={loadingGeral}
          />
          <IndicatorCard
            icon={Building2}
            label="Unidades de saúde"
            value={indicadores.unidadesTotal}
            color="teal"
            onClick={() => onNavigate?.("unidades")}
            loading={loadingGeral}
          />
        </div>
      </section>

      <TransparenciaDestaque onNavigate={onNavigate} />

      {/* Situação da Farmácia Básica */}
      <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-green-50 rounded-xl">
            <Pill className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Situação da Farmácia Básica</h2>
            <p className="text-sm text-gray-500">Distribuição do estoque de medicamentos</p>
          </div>
        </div>

        {loadingResumo ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
          </div>
        ) : farmacia.total === 0 ? (
          <p className="text-gray-500 text-center py-8">Nenhum medicamento cadastrado no momento.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Indicadores */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Package className="w-4 h-4 text-gray-500" />
                  <p className="text-xs text-gray-500">Total de medicamentos</p>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{farmacia.total}</p>
              </div>
              <div className="bg-green-50 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <p className="text-xs text-gray-500">Disponíveis</p>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-green-700">{farmacia.disponiveis}</p>
              </div>
              <div className="bg-orange-50 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="w-4 h-4 text-orange-600" />
                  <p className="text-xs text-gray-500">Estoque baixo</p>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-orange-700">{farmacia.baixo}</p>
              </div>
              <div className="bg-red-50 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <p className="text-xs text-gray-500">Estoque zerado</p>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-red-700">{farmacia.zerado}</p>
              </div>
            </div>

            {/* Gráfico */}
            <div>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={dadosGrafico}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={50}
                    paddingAngle={2}
                    label={({ name, value }) => value > 0 ? `${name}: ${value}` : ""}
                  >
                    {dadosGrafico.map((_, index) => (
                      <Cell key={index} fill={CORES_GRAFICO[index]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb", fontSize: "14px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "13px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      {/* Última atualização */}
      <section className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-gray-400 pt-2 text-center">
        <Activity className="w-4 h-4" />
        <span>Última atualização dos dados:</span>
        {ultimaAtualizacao ? (
          <span className="font-medium text-gray-600">
            {format(ultimaAtualizacao, "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
          </span>
        ) : (
          <span className="text-gray-400">sem registros</span>
        )}
      </section>
    </div>
  );
}