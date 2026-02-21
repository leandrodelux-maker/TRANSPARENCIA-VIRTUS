import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Clock, Briefcase } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const setorLabels = {
  enfermagem: "Enfermagem",
  medico: "Médicos",
  tecnico_enfermagem: "Técnicos de Enfermagem",
  farmacia: "Farmácia",
  laboratorio: "Laboratório",
  acs: "Agentes Comunitários de Saúde",
  ace: "Agentes de Combate a Endemias",
  administrativo: "Administrativo",
  saude_bucal: "Saúde Bucal",
  motorista: "Motoristas",
  guarda: "Guardas",
  limpeza: "Limpeza",
  manutencao: "Manutenção"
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
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Quadro de Funcionários
        </h2>
        <p className="text-gray-600 mb-4">
          Total de {funcionarios.length} funcionários ativos
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
          {Object.entries(estatisticas).map(([setor, data]) => (
            <Card key={setor} className="bg-white">
              <CardContent className="p-4">
                <p className="text-xs text-gray-500 mb-1">{setorLabels[setor]}</p>
                <p className="text-2xl font-bold text-green-700">{data.count}</p>
                <p className="text-xs text-gray-400">{data.horas}h/sem</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Select value={setorFiltro} onValueChange={setSetorFiltro}>
          <SelectTrigger className="w-64">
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {funcionariosFiltrados.map((func) => (
          <Card key={func.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-green-600" />
                {func.nome_completo}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{setorLabels[func.setor]}</Badge>
                <Badge variant="outline">{func.tipo_contrato}</Badge>
              </div>

              <div className="text-sm text-gray-600 flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                {func.cargo}
              </div>

              <div className="text-sm text-gray-600 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {func.carga_horaria_semanal}h semanais
              </div>

              {func.unidade_id && (
                <p className="text-xs text-gray-500">
                  {getUnidadeNome(func.unidade_id)}
                </p>
              )}

              {func.registro_profissional && (
                <p className="text-xs text-gray-500">
                  Registro: {func.registro_profissional}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}