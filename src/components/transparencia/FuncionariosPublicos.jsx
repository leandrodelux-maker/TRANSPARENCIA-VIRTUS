import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Clock, Briefcase, Heart, Stethoscope, Pill, FlaskConical, Bike, Wrench, SprayCan, FileText, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader, EmptyState, FilterChip, StatCard } from "./portal-ui";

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

const setorIcons = {
  enfermagem: Heart,
  medico: Stethoscope,
  tecnico_enfermagem: Heart,
  farmacia: Pill,
  laboratorio: FlaskConical,
  acs: Users,
  ace: SprayCan,
  administrativo: FileText,
  saude_bucal: Stethoscope,
  motorista: Bike,
  guarda: ShieldCheck,
  limpeza: SprayCan,
  manutencao: Wrench,
  outras_areas: Users,
};

const setorCores = {
  enfermagem: "red",
  medico: "blue",
  tecnico_enfermagem: "pink",
  farmacia: "green",
  laboratorio: "purple",
  acs: "teal",
  ace: "orange",
  administrativo: "blue",
  saude_bucal: "teal",
  motorista: "orange",
  guarda: "purple",
  limpeza: "green",
  manutencao: "orange",
  outras_areas: "green",
};

const contratoLabels = {
  efetivo: "Efetivo",
  contrato: "Contrato",
  terceirizado: "Terceirizado",
  estagiario: "Estagiário",
};

export default function FuncionariosPublicos() {
  const [setorFiltro, setSetorFiltro] = useState("todos");

  const { data: funcionarios = [], isLoading } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.filter({ ativo: true }, "nome_completo"),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const funcionariosFiltrados = useMemo(() => {
    if (setorFiltro === "todos") return funcionarios;
    return funcionarios.filter(f => f.setor === setorFiltro);
  }, [funcionarios, setorFiltro]);

  const estatisticas = useMemo(() => {
    const stats = {};
    funcionarios.forEach(f => {
      if (!stats[f.setor]) stats[f.setor] = { count: 0, horas: 0 };
      stats[f.setor].count++;
      stats[f.setor].horas += f.carga_horaria_semanal || 0;
    });
    return stats;
  }, [funcionarios]);

  const getUnidadeNome = (id) => {
    const unidade = unidades.find(u => u.id === id);
    return unidade?.nome || "Não vinculado";
  };

  if (isLoading) {
    return (
      <div>
        <SectionHeader icon={Users} title="Quadro de Funcionários" subtitle="Carregando..." />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Users}
        title="Quadro de Funcionários"
        subtitle={`${funcionarios.length} profissionais ativos na Secretaria de Saúde`}
      />

      {/* Estatísticas por setor */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
        {Object.entries(estatisticas).map(([setor, data]) => {
          const Icon = setorIcons[setor] || Users;
          return (
            <StatCard
              key={setor}
              icon={Icon}
              label={setorLabels[setor] || setor}
              value={data.count}
              color={setorCores[setor] || "green"}
              subtitle={`${data.horas}h/sem`}
            />
          );
        })}
      </div>

      {/* Filtro */}
      <div className="mb-6">
        <Select value={setorFiltro} onValueChange={setSetorFiltro}>
          <SelectTrigger className="w-full sm:w-72">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os Setores</SelectItem>
            {Object.entries(setorLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Cards de funcionários */}
      {funcionariosFiltrados.length === 0 ? (
        <EmptyState icon={Users} title="Nenhum funcionário encontrado" subtitle="Tente outro setor" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {funcionariosFiltrados.map((func) => {
            const Icon = setorIcons[func.setor] || Users;
            return (
              <Card key={func.id} className="border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2.5 bg-green-50 rounded-xl flex-shrink-0">
                      <Icon className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 leading-tight line-clamp-2">{func.nome_completo}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Briefcase className="w-3.5 h-3.5" />
                        {func.cargo}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <Badge variant="secondary" className="text-xs">{setorLabels[func.setor] || func.setor}</Badge>
                    <Badge variant="outline" className="text-xs">{contratoLabels[func.tipo_contrato] || func.tipo_contrato}</Badge>
                  </div>

                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {func.carga_horaria_semanal}h semanais
                    </div>
                    {func.unidade_id && (
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        {getUnidadeNome(func.unidade_id)}
                      </div>
                    )}
                    {func.registro_profissional && (
                      <div className="text-xs text-gray-500">Registro: {func.registro_profissional}</div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}