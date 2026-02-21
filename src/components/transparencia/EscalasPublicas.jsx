import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";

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

  const turnoLabels = {
    manha: "Manhã",
    tarde: "Tarde",
    noite: "Noite",
    plantao_12h: "Plantão 12h",
    plantao_24h: "Plantão 24h"
  };

  const diasDoMes = useMemo(() => {
    return eachDayOfInterval({
      start: startOfMonth(mesAtual),
      end: endOfMonth(mesAtual)
    });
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
    let dados = escalasPorDia;
    
    const filtrado = {};
    Object.keys(dados).forEach(data => {
      let escalas = dados[data];
      
      // Filtrar por categoria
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
      
      // Filtrar por unidade
      if (unidadeFiltro !== "todas") {
        escalas = escalas.filter(e => e.unidade_id === unidadeFiltro);
      }
      
      if (escalas.length > 0) filtrado[data] = escalas;
    });
    
    return filtrado;
  }, [escalasPorDia, categoriaSelecionada, unidadeFiltro]);

  if (loadingSaude || loadingMotorista) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-green-600" />
              Escalas e Horários
            </h2>
            <p className="text-gray-600 capitalize">
              {format(mesAtual, "MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setMesAtual(subMonths(mesAtual, 1))}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={() => setMesAtual(new Date())}>
              Hoje
            </Button>
            <Button variant="outline" size="icon" onClick={() => setMesAtual(addMonths(mesAtual, 1))}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Filtrar por Categoria:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={categoriaSelecionada === "todos" ? "default" : "outline"}
                onClick={() => setCategoriaSelecionada("todos")}
                size="sm"
              >
                Todos
              </Button>
              <Button
                variant={categoriaSelecionada === "enfermeiro" ? "default" : "outline"}
                onClick={() => setCategoriaSelecionada("enfermeiro")}
                size="sm"
              >
                Enfermeiros
              </Button>
              <Button
                variant={categoriaSelecionada === "medico" ? "default" : "outline"}
                onClick={() => setCategoriaSelecionada("medico")}
                size="sm"
              >
                Médicos
              </Button>
              <Button
                variant={categoriaSelecionada === "tecnico_enfermagem" ? "default" : "outline"}
                onClick={() => setCategoriaSelecionada("tecnico_enfermagem")}
                size="sm"
              >
                Técnicos
              </Button>
              <Button
                variant={categoriaSelecionada === "motorista" ? "default" : "outline"}
                onClick={() => setCategoriaSelecionada("motorista")}
                size="sm"
              >
                Motoristas
              </Button>
              <Button
                variant={categoriaSelecionada === "guarda" ? "default" : "outline"}
                onClick={() => setCategoriaSelecionada("guarda")}
                size="sm"
              >
                Guardas
              </Button>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Filtrar por Unidade:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={unidadeFiltro === "todas" ? "default" : "outline"}
                onClick={() => setUnidadeFiltro("todas")}
                size="sm"
              >
                Todas
              </Button>
              {unidades.map(unidade => (
                <Button
                  key={unidade.id}
                  variant={unidadeFiltro === unidade.id ? "default" : "outline"}
                  onClick={() => setUnidadeFiltro(unidade.id)}
                  size="sm"
                >
                  {unidade.nome}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Calendário de Escalas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 mb-2">
            {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((dia) => (
              <div key={dia} className="text-center font-semibold text-sm text-gray-600 py-2">
                {dia}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: getDay(diasDoMes[0]) }).map((_, i) => (
              <div key={`empty-${i}`} className="h-24" />
            ))}
            
            {diasDoMes.map((dia) => {
              const dataKey = format(dia, "yyyy-MM-dd");
              const escalas = escalasFiltradas[dataKey] || [];
              const isHoje = isSameDay(dia, new Date());

              return (
                <div
                  key={dataKey}
                  className={`border rounded-lg p-2 min-h-24 ${
                    isHoje ? "bg-green-50 border-green-500" : "bg-white"
                  }`}
                >
                  <div className={`text-sm font-semibold mb-1 ${isHoje ? "text-green-700" : "text-gray-700"}`}>
                    {format(dia, "d")}
                  </div>
                  <div className="space-y-1">
                    {escalas.slice(0, 3).map((escala, idx) => {
                      const corCategoria = 
                        escala.categoria === "medico" ? "bg-blue-100 text-blue-800" :
                        escala.categoria === "enfermeiro" ? "bg-purple-100 text-purple-800" :
                        escala.categoria === "tecnico_enfermagem" ? "bg-pink-100 text-pink-800" :
                        escala.tipo === "motorista" ? "bg-orange-100 text-orange-800" :
                        "bg-gray-100 text-gray-800";

                      return (
                        <div
                          key={idx}
                          className={`text-xs p-1 rounded ${corCategoria}`}
                          title={`${escala.funcionario_nome} - ${escala.hora_entrada} às ${escala.hora_saida}`}
                        >
                          <div className="font-medium truncate">{escala.funcionario_nome}</div>
                          <div className="text-xs opacity-75">{escala.hora_entrada}-{escala.hora_saida}</div>
                        </div>
                      );
                    })}
                    {escalas.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{escalas.length - 3} mais
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 grid grid-cols-1 gap-4">
        {Object.entries(escalasFiltradas)
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([data, escalas]) => (
            <Card key={data}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">
                  {format(new Date(data), "EEEE, d 'de' MMMM", { locale: ptBR })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {escalas.map((escala, idx) => {
                    const corCategoria = 
                      escala.categoria === "medico" ? "border-blue-500 bg-blue-50" :
                      escala.categoria === "enfermeiro" ? "border-purple-500 bg-purple-50" :
                      escala.categoria === "tecnico_enfermagem" ? "border-pink-500 bg-pink-50" :
                      escala.tipo === "motorista" ? "border-orange-500 bg-orange-50" :
                      "border-gray-500 bg-gray-50";

                    return (
                      <div key={idx} className={`border-l-4 ${corCategoria} p-3 rounded-r-lg`}>
                        <div className="font-semibold text-sm mb-1">{escala.funcionario_nome}</div>
                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                          <Badge variant="secondary" className="text-xs">
                            {escala.tipo_profissional}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {turnoLabels[escala.turno]}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-700">
                          <Clock className="w-3 h-3" />
                          {escala.hora_entrada} - {escala.hora_saida}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">{escala.unidade_nome}</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {Object.keys(escalasFiltradas).length === 0 && (
        <Card className="mt-6">
          <CardContent className="p-12 text-center text-gray-500">
            Nenhuma escala encontrada para o período selecionado
          </CardContent>
        </Card>
      )}
    </div>
  );
}