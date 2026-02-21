import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function EscalasPublicas() {
  const [mesAtual] = useState(new Date());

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

  if (loadingSaude || loadingMotorista) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-green-600" />
          Escalas e Horários
        </h2>
        <p className="text-gray-600">
          Período: {format(mesAtual, "MMMM/yyyy", { locale: ptBR })}
        </p>
      </div>

      <Tabs defaultValue="saude">
        <TabsList>
          <TabsTrigger value="saude">
            Profissionais de Saúde ({escalasSaude.length})
          </TabsTrigger>
          <TabsTrigger value="motoristas">
            Motoristas e Guardas ({escalasMotorista.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="saude">
          <Card>
            <CardHeader>
              <CardTitle>Escalas de Enfermeiros, Médicos e Técnicos</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Profissional</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Unidade</TableHead>
                    <TableHead>Turno</TableHead>
                    <TableHead>Horário</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {escalasSaude.map((escala) => (
                    <TableRow key={escala.id}>
                      <TableCell>
                        {format(new Date(escala.data), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell className="font-medium">
                        {getFuncionarioNome(escala.funcionario_id)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{escala.categoria}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {getUnidadeNome(escala.unidade_id)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{turnoLabels[escala.turno]}</Badge>
                      </TableCell>
                      <TableCell className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-500" />
                        {escala.hora_entrada} - {escala.hora_saida}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="motoristas">
          <Card>
            <CardHeader>
              <CardTitle>Escalas de Motoristas e Guardas</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Função</TableHead>
                    <TableHead>Local</TableHead>
                    <TableHead>Turno</TableHead>
                    <TableHead>Horário</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {escalasMotorista.map((escala) => (
                    <TableRow key={escala.id}>
                      <TableCell>
                        {format(new Date(escala.data), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell className="font-medium">
                        {getFuncionarioNome(escala.funcionario_id)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {escala.tipo === "motorista" ? "Motorista" : "Guarda"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {getUnidadeNome(escala.unidade_id)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{turnoLabels[escala.turno]}</Badge>
                      </TableCell>
                      <TableCell className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-500" />
                        {escala.hora_entrada} - {escala.hora_saida}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}