import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SectionHeader, EmptyState, FilterChip } from "./portal-ui";

const turnoLabels = {
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
  plantao_12h: "Plantão 12h",
  plantao_24h: "Plantão 24h"
};

const categoriaCores = {
  medico: "bg-blue-100 text-blue-800",
  enfermeiro: "bg-purple-100 text-purple-800",
  tecnico_enfermagem: "bg-pink-100 text-pink-800",
  motorista: "bg-orange-100 text-orange-800",
  guarda: "bg-gray-100 text-gray-800",
};

const categoriaBordas = {
  medico: "border-blue-400 bg-blue-50",
  enfermeiro: "border-purple-400 bg-purple-50",
  tecnico_enfermagem: "border-pink-400 bg-pink-50",
  motorista: "border-orange-400 bg-orange-50",
  guarda: "border-gray-400 bg-gray-50",
};

export default function EscalasPublicas() {
  const [mesAtual, setMesAtual] = useState(new Date());
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("todos");
  const [unidadeFiltro, setUnidadeFiltro] = useState("todas");

  const { data: escalasSaude = [], isLoading: loadingSaude } = useQuery({
    queryKey: ["escalas-saude", mesAtual],
    queryFn: async () => {
      const inicio = format(startOfMonth(mesAtual), "yyyy-MM-dd");
      const fim = format(endOfMonth(mesAtual), "yyyy-MM-dd");
      const escalas = await base44.entities.EscalaSaude.list("-data", 500);
      return escalas.filter(e => e.data >= inicio && e.data <= fim);
    },
  });

  const { data: escalasMotorista = [], isLoading: loadingMotorista } = useQuery({
    queryKey: ["escalas-motorista", mesAtual],
    queryFn: async () => {
      const inicio = format(startOfMonth(mesAtual), "yyyy-MM-dd");
      const fim = format(endOfMonth(mesAtual), "yyyy-MM-dd");
      const escalas = await base44.entities.EscalaMotoristaGuarda.list("-data", 500);
      return escalas.filter(e => e.data >= inicio && e.data <= fim);
    },
  });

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
    return func?.nome_completo || "N/A";
  };

  const getUnidadeNome = (id) => {
    const unidade = unidades.find(u => u.id === id);
    return unidade?.nome || "N/A";
  };

  const diasDoMes = useMemo(() => {
    return eachDayOfInterval({ start: startOfMonth(mesAtual), end: endOfMonth(mesAtual) });
  }, [mesAtual]);

  const escalasPorDia = useMemo(() => {
    const mapa = {};
    [...escalasSaude, ...escalasMotorista].forEach(escala => {
      const dataKey = escala.data;
      if (!mapa[dataKey]) mapa[dataKey] = [];
      const func = funcionarios.find(f => f.id === escala.funcionario_id);
      const unidade = unidades.find(u => u.id === escala.unidade_id);
      mapa[dataKey].push({
        ...escala,
        funcionario_nome: func?.nome_completo || "N/A",
        unidade_nome: unidade?.nome || "N/A",
        tipo_profissional: escala.categoria || escala.tipo
      });
    });
    return mapa;
  }, [escalasSaude, escalasMotorista, funcionarios, unidades]);

  const escalasFiltradas = useMemo(() => {
    const filtrado = {};
    Object.keys(escalasPorDia).forEach(data => {
      let escalas = escalasPorDia[data];
      if (categoriaSelecionada !== "todos") {
        escalas = escalas.filter(e => {
          if (categoriaSelecionada === "enfermeiro") return e.categoria === "enfermeiro";
          if (categoriaSelecionada === "medico") return e.categoria === "medico";
          if (categoriaSelecionada === "tecnico_enfermagem") return e.categoria === "tecnico_enfermagem";
          if (categoriaSelecionada === "motorista") return e.tipo === "motorista";
          if (categoriaSelecionada === "guarda") return e.tipo === "guarda";
          return true;
        });
      }
      if (unidadeFiltro !== "todas") {
        escalas = escalas.filter(e => e.unidade_id === unidadeFiltro);
      }
      if (escalas.length > 0) filtrado[data] = escalas;
    });
    return filtrado;
  }, [escalasPorDia, categoriaSelecionada, unidadeFiltro]);

  if (loadingSaude || loadingMotorista) {
    return (
      <div>
        <SectionHeader icon={Calendar} title="Escalas e Horários" subtitle="Carregando..." />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Calendar}
        title="Escalas e Horários"
        subtitle={format(mesAtual, "MMMM 'de' yyyy", { locale: ptBR })}
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setMesAtual(subMonths(mesAtual, 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setMesAtual(new Date())}>Hoje</Button>
          <Button variant="outline" size="icon" onClick={() => setMesAtual(addMonths(mesAtual, 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </SectionHeader>

      {/* Filtros */}
      <div className="space-y-3 mb-6">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-2">Categoria:</p>
          <div className="flex flex-wrap gap-2">
            <FilterChip active={categoriaSelecionada === "todos"} onClick={() => setCategoriaSelecionada("todos")}>Todos</FilterChip>
            <FilterChip active={categoriaSelecionada === "enfermeiro"} onClick={() => setCategoriaSelecionada("enfermeiro")}>Enfermeiros</FilterChip>
            <FilterChip active={categoriaSelecionada === "medico"} onClick={() => setCategoriaSelecionada("medico")}>Médicos</FilterChip>
            <FilterChip active={categoriaSelecionada === "tecnico_enfermagem"} onClick={() => setCategoriaSelecionada("tecnico_enfermagem")}>Técnicos</FilterChip>
            <FilterChip active={categoriaSelecionada === "motorista"} onClick={() => setCategoriaSelecionada("motorista")}>Motoristas</FilterChip>
            <FilterChip active={categoriaSelecionada === "guarda"} onClick={() => setCategoriaSelecionada("guarda")}>Guardas</FilterChip>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-600 mb-2">Unidade:</p>
          <div className="flex flex-wrap gap-2">
            <FilterChip active={unidadeFiltro === "todas"} onClick={() => setUnidadeFiltro("todas")}>Todas</FilterChip>
            {unidades.map(unidade => (
              <FilterChip key={unidade.id} active={unidadeFiltro === unidade.id} onClick={() => setUnidadeFiltro(unidade.id)}>
                {unidade.nome}
              </FilterChip>
            ))}
          </div>
        </div>
      </div>

      {/* Calendário */}
      <Card className="border-gray-100 shadow-sm mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Calendário de Escalas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
            {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((dia) => (
              <div key={dia} className="text-center font-semibold text-xs text-gray-500 py-2">{dia}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {Array.from({ length: getDay(diasDoMes[0]) }).map((_, i) => (
              <div key={`empty-${i}`} className="h-20 sm:h-24" />
            ))}

            {diasDoMes.map((dia) => {
              const dataKey = format(dia, "yyyy-MM-dd");
              const escalas = escalasFiltradas[dataKey] || [];
              const isHoje = isSameDay(dia, new Date());

              return (
                <div
                  key={dataKey}
                  className={`border rounded-lg p-1.5 min-h-20 sm:min-h-24 ${isHoje ? "bg-green-50 border-green-400" : "bg-white border-gray-100"}`}
                >
                  <div className={`text-xs font-semibold mb-1 ${isHoje ? "text-green-700" : "text-gray-600"}`}>
                    {format(dia, "d")}
                  </div>
                  <div className="space-y-1">
                    {escalas.slice(0, 3).map((escala, idx) => {
                      const cor = categoriaCores[escala.categoria] || (escala.tipo === "motorista" ? categoriaCores.motorista : categoriaCores.guarda);
                      return (
                        <div
                          key={idx}
                          className={`text-xs p-1 rounded ${cor} truncate`}
                          title={`${escala.funcionario_nome} - ${escala.hora_entrada} às ${escala.hora_saida}`}
                        >
                          <div className="font-medium truncate">{escala.funcionario_nome}</div>
                          <div className="opacity-75">{escala.hora_entrada}-{escala.hora_saida}</div>
                        </div>
                      );
                    })}
                    {escalas.length > 3 && (
                      <div className="text-xs text-gray-400 text-center">+{escalas.length - 3}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Lista detalhada */}
      {Object.keys(escalasFiltradas).length === 0 ? (
        <EmptyState icon={Calendar} title="Nenhuma escala encontrada" subtitle="Tente outro período ou filtro" />
      ) : (
        <div className="space-y-4">
          {Object.entries(escalasFiltradas)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([data, escalas]) => (
              <Card key={data} className="border-gray-100 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base capitalize">
                    {format(new Date(data), "EEEE, d 'de' MMMM", { locale: ptBR })}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {escalas.map((escala, idx) => {
                      const borda = categoriaBordas[escala.categoria] || (escala.tipo === "motorista" ? categoriaBordas.motorista : categoriaBordas.guarda);
                      return (
                        <div key={idx} className={`border-l-4 ${borda} p-3 rounded-r-lg`}>
                          <div className="font-semibold text-sm mb-1.5">{escala.funcionario_nome}</div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Badge variant="secondary" className="text-xs">{escala.tipo_profissional}</Badge>
                            <Badge variant="outline" className="text-xs">{turnoLabels[escala.turno]}</Badge>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Clock className="w-3 h-3" />
                            {escala.hora_entrada} - {escala.hora_saida}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                            <Users className="w-3 h-3" />
                            {escala.unidade_nome}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}
    </div>
  );
}