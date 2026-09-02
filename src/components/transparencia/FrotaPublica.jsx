import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Car, Ambulance, Bus, Bike, Truck, Search, MapPin, Gauge, FileText, Building2, TrendingUp, Fuel, Info, User, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SectionHeader, EmptyState, StatCard, TableCard } from "./portal-ui";

const tipoLabels = {
  ambulancia: "Ambulância",
  carro: "Veículo de passeio",
  van: "Van",
  moto: "Motocicleta",
  caminhonete: "Caminhonete",
};

const tipoIcons = {
  ambulancia: Ambulance,
  carro: Car,
  van: Bus,
  moto: Bike,
  caminhonete: Truck,
};

const tipoCores = {
  ambulancia: "bg-red-50 text-red-600",
  carro: "bg-blue-50 text-blue-600",
  van: "bg-purple-50 text-purple-600",
  moto: "bg-orange-50 text-orange-600",
  caminhonete: "bg-teal-50 text-teal-600",
};

const statusInfo = {
  ativo: { label: "Disponível", cor: "bg-green-100 text-green-800 border-green-200", descricao: "Veículo pronto para uso" },
  manutencao: { label: "Em manutenção", cor: "bg-orange-100 text-orange-800 border-orange-200", descricao: "Em reparo ou revisão" },
  inativo: { label: "Indisponível", cor: "bg-gray-200 text-gray-600 border-gray-300", descricao: "Fora de operação" },
};

export default function FrotaPublica() {
  const [termoBusca, setTermoBusca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroUnidade, setFiltroUnidade] = useState("todas");
  const [abaAtiva, setAbaAtiva] = useState("veiculos");

  const { data: veiculos = [], isLoading: loadingVeiculos } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list(),
  });

  const { data: viagens = [], isLoading: loadingViagens } = useQuery({
    queryKey: ["viagens"],
    queryFn: () => base44.entities.ViagemVeiculo.list("-data", 100),
    enabled: abaAtiva === "viagens",
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const unidadeMap = useMemo(() => {
    const map = new Map();
    unidades.forEach(u => map.set(u.id, u.nome));
    return map;
  }, [unidades]);

  const funcionarioMap = useMemo(() => {
    const map = new Map();
    funcionarios.forEach(f => map.set(f.id, f.nome_completo));
    return map;
  }, [funcionarios]);

  const veiculoMap = useMemo(() => {
    const map = new Map();
    veiculos.forEach(v => map.set(v.id, `${v.modelo} - ${v.placa}`));
    return map;
  }, [veiculos]);

  const getUnidadeNome = (id) => unidadeMap.get(id) || "Não vinculado";
  const getFuncionarioNome = (id) => funcionarioMap.get(id) || "N/A";
  const getVeiculoInfo = (id) => veiculoMap.get(id) || "N/A";

  // Indicadores (só status reais)
  const indicadores = useMemo(() => {
    const porStatus = { ativo: 0, manutencao: 0, inativo: 0 };
    veiculos.forEach(v => {
      if (v.status && porStatus[v.status] !== undefined) porStatus[v.status]++;
    });
    return {
      total: veiculos.length,
      disponiveis: porStatus.ativo,
      manutencao: porStatus.manutencao,
      indisponiveis: porStatus.inativo,
    };
  }, [veiculos]);

  const estatisticasViagens = useMemo(() => {
    const totalKm = viagens.reduce((sum, v) => sum + (v.km_rodados || 0), 0);
    const totalLitros = viagens.reduce((sum, v) => sum + (v.litros_abastecidos || 0), 0);
    return { totalKm, totalLitros };
  }, [viagens]);

  // Opções de filtro dinâmicas
  const tiposDisponiveis = useMemo(() => {
    const tipos = new Set(veiculos.map(v => v.tipo).filter(Boolean));
    return Object.entries(tipoLabels).filter(([key]) => tipos.has(key));
  }, [veiculos]);

  const statusDisponiveis = useMemo(() => {
    const statuses = new Set(veiculos.map(v => v.status).filter(Boolean));
    return Object.entries(statusInfo).filter(([key]) => statuses.has(key));
  }, [veiculos]);

  const unidadesComVeiculos = useMemo(() => {
    const ids = new Set(veiculos.map(v => v.unidade_vinculada_id).filter(Boolean));
    return unidades.filter(u => ids.has(u.id)).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [veiculos, unidades]);

  // Filtragem
  const veiculosFiltrados = useMemo(() => {
    const termo = termoBusca.trim().toLowerCase();
    let resultado = veiculos;

    if (termo) {
      resultado = resultado.filter(v =>
        (v.modelo || "").toLowerCase().includes(termo) ||
        (v.placa || "").toLowerCase().includes(termo)
      );
    }
    if (filtroTipo !== "todos") resultado = resultado.filter(v => v.tipo === filtroTipo);
    if (filtroStatus !== "todos") resultado = resultado.filter(v => v.status === filtroStatus);
    if (filtroUnidade !== "todas") resultado = resultado.filter(v => v.unidade_vinculada_id === filtroUnidade);

    return resultado;
  }, [veiculos, termoBusca, filtroTipo, filtroStatus, filtroUnidade]);

  if (loadingVeiculos) {
    return (
      <div>
        <SectionHeader icon={Car} title="Frota da Saúde" subtitle="Carregando..." />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <Skeleton className="h-12 w-full mb-4 rounded-xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Car}
        title="Frota da Saúde"
        subtitle="Conheça os veículos utilizados nos serviços da Secretaria Municipal de Saúde."
      />

      {/* Indicadores */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Car} label="Total de veículos" value={indicadores.total} color="blue" />
        <StatCard icon={Car} label="Disponíveis" value={indicadores.disponiveis} color="green" />
        <StatCard icon={Info} label="Em manutenção" value={indicadores.manutencao} color="orange" />
        <StatCard icon={Car} label="Indisponíveis" value={indicadores.indisponiveis} color="red" />
      </div>

      {/* Busca */}
      <div className="relative mb-4 max-w-xl">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          placeholder="Buscar veículo por modelo ou placa..."
          value={termoBusca}
          onChange={(e) => setTermoBusca(e.target.value)}
          className="pl-11 h-12 text-base rounded-xl"
        />
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <Select value={filtroTipo} onValueChange={setFiltroTipo}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Tipo de veículo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            {tiposDisponiveis.map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filtroStatus} onValueChange={setFiltroStatus}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Situação" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas as situações</SelectItem>
            {statusDisponiveis.map(([value, info]) => (
              <SelectItem key={value} value={value}>{info.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filtroUnidade} onValueChange={setFiltroUnidade}>
          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Unidade/Setor" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as unidades</SelectItem>
            {unidadesComVeiculos.map(u => (
              <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Legenda de status */}
      <div className="flex flex-wrap items-center gap-4 mb-6 px-4 py-3 bg-gray-50 rounded-xl text-sm">
        <span className="font-medium text-gray-500">Legenda:</span>
        {statusDisponiveis.map(([key, info]) => (
          <div key={key} className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${info.cor}`}>{info.label}</span>
            <span className="text-gray-400 text-xs hidden sm:inline">{info.descricao}</span>
          </div>
        ))}
      </div>

      <Tabs value={abaAtiva} onValueChange={setAbaAtiva}>
        <TabsList className="mb-4">
          <TabsTrigger value="veiculos">Veículos ({veiculosFiltrados.length})</TabsTrigger>
          <TabsTrigger value="viagens">Histórico de Viagens</TabsTrigger>
        </TabsList>

        <TabsContent value="veiculos">
          {veiculosFiltrados.length === 0 ? (
            <EmptyState icon={Car} title="Nenhum veículo encontrado" subtitle="Tente ajustar a busca ou os filtros" />
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-4">
                <span className="font-semibold text-gray-900">{veiculosFiltrados.length}</span> veículo(s) encontrado(s)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {veiculosFiltrados.map((veiculo) => {
                  const Icon = tipoIcons[veiculo.tipo] || Car;
                  const corTipo = tipoCores[veiculo.tipo] || "bg-gray-50 text-gray-600";
                  const status = statusInfo[veiculo.status] || statusInfo.inativo;
                  return (
                    <div key={veiculo.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                      {/* Cabeçalho do card com ícone do tipo */}
                      <div className={`p-5 ${corTipo}`}>
                        <div className="flex items-center justify-between">
                          <Icon className="w-12 h-12" strokeWidth={1.5} />
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${status.cor}`}>
                            {status.label}
                          </span>
                        </div>
                        <h3 className="font-bold text-lg text-gray-900 mt-3 leading-tight">{veiculo.modelo || "Modelo não informado"}</h3>
                        <p className="text-sm text-gray-500 mt-0.5">{tipoLabels[veiculo.tipo] || veiculo.tipo || "—"}</p>
                      </div>

                      {/* Detalhes */}
                      <div className="p-5 space-y-2.5">
                        {veiculo.placa && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400">Placa</span>
                            <span className="font-mono font-semibold text-sm text-gray-800 bg-gray-100 px-2.5 py-1 rounded-md tracking-wider">{veiculo.placa}</span>
                          </div>
                        )}
                        {veiculo.ano && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400">Ano</span>
                            <span className="text-sm font-medium text-gray-700">{veiculo.ano}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400 flex items-center gap-1"><Building2 className="w-3 h-3" />Unidade</span>
                          <span className="text-sm text-gray-700 text-right">{getUnidadeNome(veiculo.unidade_vinculada_id)}</span>
                        </div>
                        {veiculo.km_atual != null && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400 flex items-center gap-1"><Gauge className="w-3 h-3" />Hodômetro</span>
                            <span className="text-sm text-gray-700">{veiculo.km_atual.toLocaleString()} km</span>
                          </div>
                        )}
                        {veiculo.observacoes && (
                          <div className="flex items-start gap-1.5 pt-2 border-t border-gray-50">
                            <FileText className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-gray-500 leading-relaxed">{veiculo.observacoes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="viagens">
          {loadingViagens ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
              </div>
              <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
          ) : (
          <>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <StatCard icon={TrendingUp} label="KM rodados (total)" value={estatisticasViagens.totalKm.toLocaleString()} color="blue" />
            <StatCard icon={Fuel} label="Combustível (L)" value={estatisticasViagens.totalLitros.toFixed(0)} color="orange" />
          </div>
          <div className="hidden md:block">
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
          </div>
          <div className="md:hidden space-y-3">
            {viagens.length === 0 ? (
              <div className="text-center text-gray-500 py-8 bg-white rounded-2xl border border-gray-100">Nenhuma viagem registrada</div>
            ) : (
              viagens.map((viagem) => (
                <div key={viagem.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-gray-900 text-sm leading-tight">{getVeiculoInfo(viagem.veiculo_id)}</h4>
                      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1"><Calendar className="w-3 h-3" />{format(new Date(viagem.data), "dd/MM/yyyy", { locale: ptBR })}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs flex-shrink-0">{viagem.finalidade || "-"}</Badge>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center gap-2 text-gray-600"><MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />{viagem.destino || "—"}</div>
                    <div className="flex items-center gap-2 text-gray-600"><User className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />{getFuncionarioNome(viagem.motorista_id)}</div>
                    <div className="flex gap-3 text-xs text-gray-500 pt-1.5 border-t border-gray-50">
                      <span>{viagem.km_rodados || 0} km</span>
                      <span>{viagem.litros_abastecidos || 0}L</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}