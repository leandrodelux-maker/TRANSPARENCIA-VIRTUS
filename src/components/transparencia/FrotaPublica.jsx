import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Car, TrendingUp, Fuel, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function FrotaPublica() {
  const { data: veiculos = [], isLoading: loadingVeiculos } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list(),
  });

  const { data: viagens = [], isLoading: loadingViagens } = useQuery({
    queryKey: ["viagens"],
    queryFn: () => base44.entities.ViagemVeiculo.list("-data", 100),
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const estatisticasFrota = useMemo(() => {
    const totalKm = viagens.reduce((sum, v) => sum + (v.km_rodados || 0), 0);
    const totalLitros = viagens.reduce((sum, v) => sum + (v.litros_abastecidos || 0), 0);
    const totalGasto = viagens.reduce((sum, v) => sum + (v.valor_abastecimento || 0), 0);

    return { totalKm, totalLitros, totalGasto };
  }, [viagens]);

  const getFuncionarioNome = (id) => {
    const func = funcionarios.find(f => f.id === id);
    return func?.nome_completo || "N/A";
  };

  const getVeiculoInfo = (id) => {
    const veiculo = veiculos.find(v => v.id === id);
    return veiculo ? `${veiculo.modelo} - ${veiculo.placa}` : "N/A";
  };

  if (loadingVeiculos) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Gestão de Frota</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Car className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Total de Veículos</p>
                <p className="text-2xl font-bold">{veiculos.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">KM Rodados</p>
                <p className="text-2xl font-bold">
                  {estatisticasFrota.totalKm.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Fuel className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">Combustível (L)</p>
                <p className="text-2xl font-bold">
                  {estatisticasFrota.totalLitros.toFixed(0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <MapPin className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">Gasto Total</p>
                <p className="text-2xl font-bold">
                  R$ {estatisticasFrota.totalGasto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="veiculos">
        <TabsList>
          <TabsTrigger value="veiculos">Veículos</TabsTrigger>
          <TabsTrigger value="viagens">Histórico de Viagens</TabsTrigger>
        </TabsList>

        <TabsContent value="veiculos">
          <Card>
            <CardHeader>
              <CardTitle>Lista de Veículos</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Placa</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Ano</TableHead>
                    <TableHead>KM Atual</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {veiculos.map((veiculo) => (
                    <TableRow key={veiculo.id}>
                      <TableCell className="font-medium">{veiculo.placa}</TableCell>
                      <TableCell>{veiculo.modelo}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{veiculo.tipo}</Badge>
                      </TableCell>
                      <TableCell>{veiculo.ano}</TableCell>
                      <TableCell>{veiculo.km_atual?.toLocaleString() || 0} km</TableCell>
                      <TableCell>
                        <Badge
                          variant={veiculo.status === "ativo" ? "success" : "secondary"}
                        >
                          {veiculo.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="viagens">
          <Card>
            <CardHeader>
              <CardTitle>Últimas 100 Viagens</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Veículo</TableHead>
                    <TableHead>Motorista</TableHead>
                    <TableHead>Destino</TableHead>
                    <TableHead>KM</TableHead>
                    <TableHead>Combustível</TableHead>
                    <TableHead>Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {viagens.map((viagem) => (
                    <TableRow key={viagem.id}>
                      <TableCell>
                        {format(new Date(viagem.data), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell className="text-sm">
                        {getVeiculoInfo(viagem.veiculo_id)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {getFuncionarioNome(viagem.motorista_id)}
                      </TableCell>
                      <TableCell>{viagem.destino}</TableCell>
                      <TableCell>{viagem.km_rodados || 0} km</TableCell>
                      <TableCell>{viagem.litros_abastecidos || 0}L</TableCell>
                      <TableCell>
                        R$ {(viagem.valor_abastecimento || 0).toFixed(2)}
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