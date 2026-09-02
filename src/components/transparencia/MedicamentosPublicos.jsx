import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pill, TrendingDown, AlertCircle, Package, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { SectionHeader, EmptyState, FilterChip, StatCard, TableCard } from "./portal-ui";

const tipoLabels = {
  entrada: "Entrada",
  saida: "Saída",
  dispensacao: "Dispensação",
  ajuste: "Ajuste",
};

const tipoCores = {
  entrada: "bg-green-100 text-green-800",
  saida: "bg-red-100 text-red-800",
  dispensacao: "bg-blue-100 text-blue-800",
  ajuste: "bg-gray-100 text-gray-700",
};

export default function MedicamentosPublicos() {
  const [filtroEstoque, setFiltroEstoque] = useState("todos");
  const [termoPesquisa, setTermoPesquisa] = useState("");

  const { data: medicamentos = [], isLoading } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }, "nome"),
  });

  const { data: movimentacoes = [] } = useQuery({
    queryKey: ["movimentacoes"],
    queryFn: () => base44.entities.MovimentacaoMedicamento.list("-data_movimentacao", 200),
  });

  const estatisticas = useMemo(() => {
    const estoqueZerado = medicamentos.filter(m => m.estoque_atual === 0).length;
    const estoqueBaixo = medicamentos.filter(
      m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)
    ).length;
    const totalDispensacoes = movimentacoes
      .filter(m => m.tipo_movimentacao === "dispensacao")
      .reduce((sum, m) => sum + (m.numero_atendimentos || 0), 0);
    return { estoqueZerado, estoqueBaixo, totalDispensacoes };
  }, [medicamentos, movimentacoes]);

  const medicamentosFiltrados = useMemo(() => {
    let filtrados = medicamentos;
    if (filtroEstoque === "zerado") filtrados = filtrados.filter(m => m.estoque_atual === 0);
    else if (filtroEstoque === "baixo") filtrados = filtrados.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0));
    else if (filtroEstoque === "normal") filtrados = filtrados.filter(m => m.estoque_atual > (m.estoque_minimo || 0));

    if (termoPesquisa.trim()) {
      const termo = termoPesquisa.toLowerCase();
      filtrados = filtrados.filter(m =>
        m.nome?.toLowerCase().includes(termo) ||
        m.principio_ativo?.toLowerCase().includes(termo)
      );
    }
    return filtrados;
  }, [medicamentos, filtroEstoque, termoPesquisa]);

  const getMedicamentoNome = (id) => {
    const med = medicamentos.find(m => m.id === id);
    return med?.nome || "N/A";
  };

  if (isLoading) {
    return (
      <div>
        <SectionHeader icon={Pill} title="Gestão de Medicamentos" subtitle="Carregando..." />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Pill}
        title="Gestão de Medicamentos"
        subtitle={`${medicamentos.length} medicamentos cadastrados na farmácia`}
      />

      {/* Busca */}
      <div className="relative mb-6 max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Pesquisar por nome ou princípio ativo..."
          value={termoPesquisa}
          onChange={(e) => setTermoPesquisa(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Package} label="Total Medicamentos" value={medicamentos.length} color="green" />
        <StatCard icon={AlertCircle} label="Estoque Zerado" value={estatisticas.estoqueZerado} color="red" />
        <StatCard icon={TrendingDown} label="Estoque Baixo" value={estatisticas.estoqueBaixo} color="orange" />
        <StatCard icon={Pill} label="Atendimentos" value={estatisticas.totalDispensacoes} color="blue" />
      </div>

      {/* Filtros */}
      <div className="mb-6">
        <p className="text-sm font-medium text-gray-600 mb-2">Filtrar por estoque:</p>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={filtroEstoque === "todos"} onClick={() => setFiltroEstoque("todos")}>Todos ({medicamentos.length})</FilterChip>
          <FilterChip active={filtroEstoque === "zerado"} onClick={() => setFiltroEstoque("zerado")}>Zerado ({medicamentos.filter(m => m.estoque_atual === 0).length})</FilterChip>
          <FilterChip active={filtroEstoque === "baixo"} onClick={() => setFiltroEstoque("baixo")}>Baixo ({medicamentos.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)).length})</FilterChip>
          <FilterChip active={filtroEstoque === "normal"} onClick={() => setFiltroEstoque("normal")}>Normal ({medicamentos.filter(m => m.estoque_atual > (m.estoque_minimo || 0)).length})</FilterChip>
        </div>
      </div>

      <Tabs defaultValue="estoque">
        <TabsList className="mb-4">
          <TabsTrigger value="estoque">Estoque Atual</TabsTrigger>
          <TabsTrigger value="movimentacoes">Movimentações</TabsTrigger>
        </TabsList>

        <TabsContent value="estoque">
          {medicamentosFiltrados.length === 0 ? (
            <EmptyState icon={Pill} title="Nenhum medicamento encontrado" subtitle="Tente outros filtros ou termos de busca" />
          ) : (
            <TableCard title="Lista de Medicamentos">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicamento</TableHead>
                    <TableHead>Princípio Ativo</TableHead>
                    <TableHead>Dosagem</TableHead>
                    <TableHead>Forma</TableHead>
                    <TableHead>Estoque</TableHead>
                    <TableHead>Lote</TableHead>
                    <TableHead>Validade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {medicamentosFiltrados
                    .sort((a, b) => {
                      if (a.estoque_atual === 0 && b.estoque_atual !== 0) return -1;
                      if (a.estoque_atual !== 0 && b.estoque_atual === 0) return 1;
                      const aLow = a.estoque_atual <= (a.estoque_minimo || 0);
                      const bLow = b.estoque_atual <= (b.estoque_minimo || 0);
                      if (aLow && !bLow) return -1;
                      if (!aLow && bLow) return 1;
                      return 0;
                    })
                    .map((med) => {
                      const isZero = med.estoque_atual === 0;
                      const isLow = !isZero && med.estoque_atual <= (med.estoque_minimo || 0);
                      const estoqueCor = isZero
                        ? "bg-red-100 text-red-800 border-red-200"
                        : isLow
                        ? "bg-orange-100 text-orange-800 border-orange-200"
                        : "bg-green-100 text-green-800 border-green-200";

                      return (
                        <TableRow key={med.id} className={isZero ? "bg-red-50/40" : isLow ? "bg-orange-50/40" : ""}>
                          <TableCell className="font-medium">{med.nome}</TableCell>
                          <TableCell className="text-sm text-gray-600">{med.principio_ativo}</TableCell>
                          <TableCell>{med.dosagem}</TableCell>
                          <TableCell><span className="text-sm text-gray-600">{med.forma_farmaceutica}</span></TableCell>
                          <TableCell>
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${estoqueCor}`}>
                              {med.estoque_atual} {med.unidade_medida}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">{med.lote || "-"}</TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {med.validade ? format(new Date(med.validade), "dd/MM/yyyy", { locale: ptBR }) : "-"}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </TableCard>
          )}
        </TabsContent>

        <TabsContent value="movimentacoes">
          <TableCard title="Últimas 200 Movimentações">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Medicamento</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Atendimentos</TableHead>
                  <TableHead>Fornecedor/NF</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movimentacoes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                      Nenhuma movimentação registrada
                    </TableCell>
                  </TableRow>
                ) : (
                  movimentacoes.map((mov) => (
                    <TableRow key={mov.id}>
                      <TableCell>{format(new Date(mov.data_movimentacao), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                      <TableCell className="text-sm font-medium">{getMedicamentoNome(mov.medicamento_id)}</TableCell>
                      <TableCell>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${tipoCores[mov.tipo_movimentacao] || tipoCores.ajuste}`}>
                          {tipoLabels[mov.tipo_movimentacao] || mov.tipo_movimentacao}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">{mov.quantidade}</TableCell>
                      <TableCell>
                        {mov.numero_atendimentos ? (
                          <span className="text-blue-600 font-medium">{mov.numero_atendimentos} pacientes</span>
                        ) : "-"}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {mov.fornecedor && <div>{mov.fornecedor}</div>}
                        {mov.nota_fiscal && <div className="text-xs text-gray-400">NF: {mov.nota_fiscal}</div>}
                        {!mov.fornecedor && !mov.nota_fiscal && "-"}
                      </TableCell>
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