import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Car, TrendingUp, Fuel, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function FrotaPublica() {
  const [statusFiltro, setStatusFiltro] = useState("todos");
  const [tipoFiltro, setTipoFiltro] = useState("todos");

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

  const veiculosFiltrados = useMemo(() => {
    let filtrados = veiculos;
    if (statusFiltro !== "todos") {
      filtrados = filtrados.filter(v => v.status === statusFiltro);
    }
    if (tipoFiltro !== "todos") {
      filtrados = filtrados.filter(v => v.tipo === tipoFiltro);
    }
    return filtrados;
  }, [veiculos, statusFiltro, tipoFiltro]);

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

      <div className="mb-6 space-y-3">
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Filtrar por Status:</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={statusFiltro === "todos" ? "default" : "outline"}
              onClick={() => setStatusFiltro("todos")}
              size="sm"
            >
              Todos ({veiculos.length})
            </Button>
            <Button
              variant={statusFiltro === "ativo" ? "default" : "outline"}
              onClick={() => setStatusFiltro("ativo")}
              size="sm"
            >
              Ativos ({veiculos.filter(v => v.status === "ativo").length})
            </Button>
            <Button
              variant={statusFiltro === "manutencao" ? "default" : "outline"}
              onClick={() => setStatusFiltro("manutencao")}
              size="sm"
            >
              Manutenção ({veiculos.filter(v => v.status === "manutencao").length})
            </Button>
            <Button
              variant={statusFiltro === "inativo" ? "default" : "outline"}
              onClick={() => setStatusFiltro("inativo")}
              size="sm"
            >
              Inativos ({veiculos.filter(v => v.status === "inativo").length})
            </Button>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Filtrar por Tipo:</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={tipoFiltro === "todos" ? "default" : "outline"}
              onClick={() => setTipoFiltro("todos")}
              size="sm"
            >
              Todos
            </Button>
            {["ambulancia", "carro", "van", "moto", "caminhonete"].map(tipo => (
              <Button
                key={tipo}
                variant={tipoFiltro === tipo ? "default" : "outline"}
                onClick={() => setTipoFiltro(tipo)}
                size="sm"
              >
                {tipo.charAt(0).toUpperCase() + tipo.slice(1)} ({veiculos.filter(v => v.tipo === tipo).length})
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
                  {veiculosFiltrados.map((veiculo) => (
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
                    <TableHead>Finalidade</TableHead>
                    <TableHead>KM</TableHead>
                    <TableHead>Combustível</TableHead>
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
                      <TableCell>
                        <Badge variant="secondary">{viagem.finalidade || "-"}</Badge>
                      </TableCell>
                      <TableCell>{viagem.km_rodados || 0} km</TableCell>
                      <TableCell>{viagem.litros_abastecidos || 0}L</TableCell>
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