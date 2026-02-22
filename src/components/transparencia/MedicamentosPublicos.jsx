import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Pill, TrendingDown, AlertCircle, Package, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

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
    
    // Filtro por estoque
    if (filtroEstoque === "zerado") filtrados = filtrados.filter(m => m.estoque_atual === 0);
    else if (filtroEstoque === "baixo") filtrados = filtrados.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0));
    else if (filtroEstoque === "normal") filtrados = filtrados.filter(m => m.estoque_atual > (m.estoque_minimo || 0));
    
    // Filtro por pesquisa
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
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Gestão de Medicamentos
      </h2>

      {/* Campo de Pesquisa */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Pesquisar por nome ou princípio ativo..."
              value={termoPesquisa}
              onChange={(e) => setTermoPesquisa(e.target.value)}
              className="pl-10"
            />
          </div>
          {termoPesquisa && (
            <p className="text-sm text-gray-600 mt-2">
              Encontrados: <span className="font-semibold">{medicamentosFiltrados.length}</span> medicamento(s)
            </p>
          )}
        </CardContent>
      </Card>

      <div className="mb-6">
        <p className="text-sm font-medium text-gray-700 mb-2">Filtrar por Estoque:</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={filtroEstoque === "todos" ? "default" : "outline"}
            onClick={() => setFiltroEstoque("todos")}
            size="sm"
          >
            Todos ({medicamentos.length})
          </Button>
          <Button
            variant={filtroEstoque === "zerado" ? "default" : "outline"}
            onClick={() => setFiltroEstoque("zerado")}
            size="sm"
          >
            Zerado ({medicamentos.filter(m => m.estoque_atual === 0).length})
          </Button>
          <Button
            variant={filtroEstoque === "baixo" ? "default" : "outline"}
            onClick={() => setFiltroEstoque("baixo")}
            size="sm"
          >
            Baixo ({medicamentos.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)).length})
          </Button>
          <Button
            variant={filtroEstoque === "normal" ? "default" : "outline"}
            onClick={() => setFiltroEstoque("normal")}
            size="sm"
          >
            Normal ({medicamentos.filter(m => m.estoque_atual > (m.estoque_minimo || 0)).length})
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Total Medicamentos</p>
                <p className="text-2xl font-bold">{medicamentos.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-sm text-gray-500">Estoque Zerado</p>
                <p className="text-2xl font-bold text-red-600">
                  {estatisticas.estoqueZerado}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">Estoque Baixo</p>
                <p className="text-2xl font-bold text-orange-600">
                  {estatisticas.estoqueBaixo}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Pill className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Atendimentos</p>
                <p className="text-2xl font-bold">
                  {estatisticas.totalDispensacoes}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="estoque">
        <TabsList>
          <TabsTrigger value="estoque">Estoque Atual</TabsTrigger>
          <TabsTrigger value="movimentacoes">Movimentações</TabsTrigger>
        </TabsList>

        <TabsContent value="estoque">
          <Card>
            <CardHeader>
              <CardTitle>Lista de Medicamentos</CardTitle>
            </CardHeader>
            <CardContent>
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
                      
                      return (
                        <TableRow 
                          key={med.id} 
                          className={isZero ? "bg-red-50" : isLow ? "bg-orange-50" : ""}
                        >
                          <TableCell className="font-medium">{med.nome}</TableCell>
                          <TableCell className="text-sm">{med.principio_ativo}</TableCell>
                          <TableCell>{med.dosagem}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{med.forma_farmaceutica}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                isZero
                                  ? "destructive"
                                  : isLow
                                  ? "warning"
                                  : "success"
                              }
                            >
                              {med.estoque_atual} {med.unidade_medida}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">{med.lote || "-"}</TableCell>
                          <TableCell className="text-sm">
                            {med.validade
                              ? format(new Date(med.validade), "dd/MM/yyyy", { locale: ptBR })
                              : "-"}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movimentacoes">
          <Card>
            <CardHeader>
              <CardTitle>Últimas 200 Movimentações</CardTitle>
            </CardHeader>
            <CardContent>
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
                  {movimentacoes.map((mov) => (
                    <TableRow key={mov.id}>
                      <TableCell>
                        {format(new Date(mov.data_movimentacao), "dd/MM/yyyy", {
                          locale: ptBR,
                        })}
                      </TableCell>
                      <TableCell className="text-sm">
                        {getMedicamentoNome(mov.medicamento_id)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            mov.tipo_movimentacao === "entrada"
                              ? "success"
                              : mov.tipo_movimentacao === "dispensacao"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {mov.tipo_movimentacao}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{mov.quantidade}</TableCell>
                      <TableCell>
                        {mov.numero_atendimentos ? (
                          <span className="text-blue-600 font-medium">
                            {mov.numero_atendimentos} pacientes
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {mov.fornecedor && <div>{mov.fornecedor}</div>}
                        {mov.nota_fiscal && (
                          <div className="text-xs text-gray-500">NF: {mov.nota_fiscal}</div>
                        )}
                        {!mov.fornecedor && !mov.nota_fiscal && "-"}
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