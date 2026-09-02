import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Car, TrendingUp, Fuel, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SectionHeader, EmptyState, FilterChip, StatCard, TableCard } from "./portal-ui";

const tipoLabels = {
  ambulancia: "Ambulância",
  carro: "Carro",
  van: "Van",
  moto: "Moto",
  caminhonete: "Caminhonete",
};

const statusLabels = {
  ativo: "Ativo",
  manutencao: "Manutenção",
  inativo: "Inativo",
};

const statusCores = {
  ativo: "bg-green-100 text-green-800 border-green-200",
  manutencao: "bg-orange-100 text-orange-800 border-orange-200",
  inativo: "bg-gray-100 text-gray-600 border-gray-200",
};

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
    if (statusFiltro !== "todos") filtrados = filtrados.filter(v => v.status === statusFiltro);
    if (tipoFiltro !== "todos") filtrados = filtrados.filter(v => v.tipo === tipoFiltro);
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

  if (loadingVeiculos || loadingViagens) {
    return (
      <div>
        <SectionHeader icon={Car} title="Gestão de Frota" subtitle="Carregando..." />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Car}
        title="Gestão de Frota"
        subtitle={`${veiculos.length} veículos cadastrados na Secretaria de Saúde`}
      />

      {/* Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard icon={Car} label="Total de Veículos" value={veiculos.length} color="green" />
        <StatCard icon={TrendingUp} label="KM Rodados" value={estatisticasFrota.totalKm.toLocaleString()} color="blue" />
        <StatCard icon={Fuel} label="Combustível (L)" value={estatisticasFrota.totalLitros.toFixed(0)} color="orange" />
      </div>

      {/* Filtros */}
      <div className="space-y-3 mb-6">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-2">Status:</p>
          <div className="flex flex-wrap gap-2">
            <FilterChip active={statusFiltro === "todos"} onClick={() => setStatusFiltro("todos")}>Todos ({veiculos.length})</FilterChip>
            <FilterChip active={statusFiltro === "ativo"} onClick={() => setStatusFiltro("ativo")}>Ativos ({veiculos.filter(v => v.status === "ativo").length})</FilterChip>
            <FilterChip active={statusFiltro === "manutencao"} onClick={() => setStatusFiltro("manutencao")}>Manutenção ({veiculos.filter(v => v.status === "manutencao").length})</FilterChip>
            <FilterChip active={statusFiltro === "inativo"} onClick={() => setStatusFiltro("inativo")}>Inativos ({veiculos.filter(v => v.status === "inativo").length})</FilterChip>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-600 mb-2">Tipo:</p>
          <div className="flex flex-wrap gap-2">
            <FilterChip active={tipoFiltro === "todos"} onClick={() => setTipoFiltro("todos")}>Todos</FilterChip>
            {Object.entries(tipoLabels).map(([value, label]) => (
              <FilterChip key={value} active={tipoFiltro === value} onClick={() => setTipoFiltro(value)}>
                {label} ({veiculos.filter(v => v.tipo === value).length})
              </FilterChip>
            ))}
          </div>
        </div>
      </div>

      <Tabs defaultValue="veiculos">
        <TabsList className="mb-4">
          <TabsTrigger value="veiculos">Veículos</TabsTrigger>
          <TabsTrigger value="viagens">Histórico de Viagens</TabsTrigger>
        </TabsList>

        <TabsContent value="veiculos">
          {veiculosFiltrados.length === 0 ? (
            <EmptyState icon={Car} title="Nenhum veículo encontrado" subtitle="Tente outros filtros" />
          ) : (
            <TableCard title="Lista de Veículos">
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
                      <TableCell><Badge variant="secondary">{tipoLabels[veiculo.tipo] || veiculo.tipo}</Badge></TableCell>
                      <TableCell>{veiculo.ano}</TableCell>
                      <TableCell>{veiculo.km_atual?.toLocaleString() || 0} km</TableCell>
                      <TableCell>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusCores[veiculo.status] || statusCores.inativo}`}>
                          {statusLabels[veiculo.status] || veiculo.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableCard>
          )}
        </TabsContent>

        <TabsContent value="viagens">
          <TableCard title="Últimas 100 Viagens">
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
                {viagens.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                      Nenhuma viagem registrada
                    </TableCell>
                  </TableRow>
                ) : (
                  viagens.map((viagem) => (
                    <TableRow key={viagem.id}>
                      <TableCell>{format(new Date(viagem.data), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                      <TableCell className="text-sm">{getVeiculoInfo(viagem.veiculo_id)}</TableCell>
                      <TableCell className="text-sm">{getFuncionarioNome(viagem.motorista_id)}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-sm">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          {viagem.destino}
                        </span>
                      </TableCell>
                      <TableCell><Badge variant="secondary">{viagem.finalidade || "-"}</Badge></TableCell>
                      <TableCell>{viagem.km_rodados || 0} km</TableCell>
                      <TableCell>{viagem.litros_abastecidos || 0}L</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}