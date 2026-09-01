import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Filter, Calendar, TrendingUp, TrendingDown, Package, AlertCircle } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { ptBR } from "date-fns/locale";
import GraficosConsumoMedicamentos from "./GraficosConsumoMedicamentos";

export default function RelatoriosMedicamentos() {
  const [configuracao, setConfiguracao] = useState({
    periodo: "mensal",
    dataInicio: format(startOfMonth(new Date()), "yyyy-MM-dd"),
    dataFim: format(endOfMonth(new Date()), "yyyy-MM-dd"),
    tipoMovimentacao: "todas",
    unidade: "todas",
    statusEstoque: "todos"
  });

  const { data: medicamentos = [] } = useQuery({
    queryKey: ["medicamentos-relatorio"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }),
  });

  const { data: movimentacoes = [] } = useQuery({
    queryKey: ["movimentacoes-relatorio"],
    queryFn: () => base44.entities.MovimentacaoMedicamento.list("-data_movimentacao", 1000),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades-relatorio"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }),
  });

  const handlePeriodoChange = (periodo) => {
    const hoje = new Date();
    let dataInicio, dataFim;

    switch (periodo) {
      case "mensal":
        dataInicio = startOfMonth(hoje);
        dataFim = endOfMonth(hoje);
        break;
      case "anual":
        dataInicio = startOfYear(hoje);
        dataFim = endOfYear(hoje);
        break;
      case "personalizado":
        dataInicio = new Date();
        dataFim = new Date();
        break;
      default:
        dataInicio = startOfMonth(hoje);
        dataFim = endOfMonth(hoje);
    }

    setConfiguracao({
      ...configuracao,
      periodo,
      dataInicio: format(dataInicio, "yyyy-MM-dd"),
      dataFim: format(dataFim, "yyyy-MM-dd")
    });
  };

  const dadosRelatorio = useMemo(() => {
    // Filtrar movimentações por período
    let movimentacoesFiltradas = movimentacoes.filter(m => {
      const dataMovimentacao = new Date(m.data_movimentacao);
      const inicio = new Date(configuracao.dataInicio);
      const fim = new Date(configuracao.dataFim);
      fim.setHours(23, 59, 59);
      return dataMovimentacao >= inicio && dataMovimentacao <= fim;
    });

    // Filtrar por tipo de movimentação
    if (configuracao.tipoMovimentacao !== "todas") {
      movimentacoesFiltradas = movimentacoesFiltradas.filter(
        m => m.tipo_movimentacao === configuracao.tipoMovimentacao
      );
    }

    // Filtrar por unidade
    if (configuracao.unidade !== "todas") {
      movimentacoesFiltradas = movimentacoesFiltradas.filter(
        m => m.unidade_id === configuracao.unidade
      );
    }

    // Filtrar medicamentos por status de estoque
    let medicamentosFiltrados = medicamentos;
    if (configuracao.statusEstoque !== "todos") {
      if (configuracao.statusEstoque === "zerado") {
        medicamentosFiltrados = medicamentos.filter(m => m.estoque_atual === 0);
      } else if (configuracao.statusEstoque === "baixo") {
        medicamentosFiltrados = medicamentos.filter(
          m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)
        );
      } else if (configuracao.statusEstoque === "normal") {
        medicamentosFiltrados = medicamentos.filter(
          m => m.estoque_atual > (m.estoque_minimo || 0)
        );
      }
    }

    // Calcular estatísticas
    const totalEntradas = movimentacoesFiltradas
      .filter(m => m.tipo_movimentacao === "entrada")
      .reduce((sum, m) => sum + m.quantidade, 0);

    const totalSaidas = movimentacoesFiltradas
      .filter(m => m.tipo_movimentacao === "saida" || m.tipo_movimentacao === "dispensacao")
      .reduce((sum, m) => sum + m.quantidade, 0);

    const totalDispensacoes = movimentacoesFiltradas
      .filter(m => m.tipo_movimentacao === "dispensacao")
      .reduce((sum, m) => sum + (m.numero_atendimentos || 0), 0);

    // Medicamentos mais movimentados
    const medicamentosMov = {};
    movimentacoesFiltradas.forEach(m => {
      if (!medicamentosMov[m.medicamento_id]) {
        medicamentosMov[m.medicamento_id] = 0;
      }
      medicamentosMov[m.medicamento_id] += m.quantidade;
    });

    const topMedicamentos = Object.entries(medicamentosMov)
      .map(([id, quantidade]) => {
        const med = medicamentos.find(m => m.id === id);
        return { id, nome: med?.nome || "N/A", quantidade };
      })
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 10);

    return {
      movimentacoes: movimentacoesFiltradas,
      medicamentos: medicamentosFiltrados,
      estatisticas: {
        totalEntradas,
        totalSaidas,
        totalDispensacoes,
        totalMovimentacoes: movimentacoesFiltradas.length,
        medicamentosZerados: medicamentos.filter(m => m.estoque_atual === 0).length,
        medicamentosBaixos: medicamentos.filter(
          m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)
        ).length
      },
      topMedicamentos
    };
  }, [movimentacoes, medicamentos, configuracao]);

  const exportarCSV = () => {
    const headers = ["Data", "Medicamento", "Tipo", "Quantidade", "Unidade", "Responsável"];
    const rows = dadosRelatorio.movimentacoes.map(m => {
      const med = medicamentos.find(med => med.id === m.medicamento_id);
      const unidade = unidades.find(u => u.id === m.unidade_id);
      return [
        format(new Date(m.data_movimentacao), "dd/MM/yyyy", { locale: ptBR }),
        med?.nome || "N/A",
        m.tipo_movimentacao,
        m.quantidade,
        unidade?.nome || "N/A",
        m.funcionario_responsavel_id || "-"
      ];
    });

    const csv = [headers, ...rows].map(row => row.join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio_medicamentos_${format(new Date(), "yyyyMMdd_HHmmss")}.csv`;
    a.click();
  };

  const getNomeUnidade = (id) => {
    const unidade = unidades.find(u => u.id === id);
    return unidade?.nome || "-";
  };

  const getNomeMedicamento = (id) => {
    const med = medicamentos.find(m => m.id === id);
    return med?.nome || "N/A";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-600" />
            Relatórios de Medicamentos
          </h2>
          <p className="text-sm text-gray-600">
            Configure e gere relatórios personalizados sobre medicamentos
          </p>
        </div>
        <Button onClick={exportarCSV} className="gap-2">
          <Download className="w-4 h-4" />
          Exportar CSV
        </Button>
      </div>

      {/* Configurações do Relatório */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Configuração do Relatório
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label>Período</Label>
              <Select 
                value={configuracao.periodo} 
                onValueChange={handlePeriodoChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mensal">Mensal (Mês Atual)</SelectItem>
                  <SelectItem value="anual">Anual (Ano Atual)</SelectItem>
                  <SelectItem value="personalizado">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Data Início</Label>
              <Input
                type="date"
                value={configuracao.dataInicio}
                onChange={(e) => setConfiguracao({ ...configuracao, dataInicio: e.target.value })}
                disabled={configuracao.periodo !== "personalizado"}
              />
            </div>

            <div>
              <Label>Data Fim</Label>
              <Input
                type="date"
                value={configuracao.dataFim}
                onChange={(e) => setConfiguracao({ ...configuracao, dataFim: e.target.value })}
                disabled={configuracao.periodo !== "personalizado"}
              />
            </div>

            <div>
              <Label>Tipo de Movimentação</Label>
              <Select
                value={configuracao.tipoMovimentacao}
                onValueChange={(value) => setConfiguracao({ ...configuracao, tipoMovimentacao: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas</SelectItem>
                  <SelectItem value="entrada">Entradas</SelectItem>
                  <SelectItem value="saida">Saídas</SelectItem>
                  <SelectItem value="dispensacao">Dispensações</SelectItem>
                  <SelectItem value="ajuste">Ajustes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Unidade de Saúde</Label>
              <Select
                value={configuracao.unidade}
                onValueChange={(value) => setConfiguracao({ ...configuracao, unidade: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas</SelectItem>
                  {unidades.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Status do Estoque</Label>
              <Select
                value={configuracao.statusEstoque}
                onValueChange={(value) => setConfiguracao({ ...configuracao, statusEstoque: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="zerado">Zerado</SelectItem>
                  <SelectItem value="baixo">Baixo</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gráficos de Movimentação e Consumo */}
      <GraficosConsumoMedicamentos />

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Total Entradas</p>
                <p className="text-2xl font-bold text-green-600">
                  {dadosRelatorio.estatisticas.totalEntradas}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-sm text-gray-500">Total Saídas</p>
                <p className="text-2xl font-bold text-red-600">
                  {dadosRelatorio.estatisticas.totalSaidas}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Atendimentos</p>
                <p className="text-2xl font-bold text-blue-600">
                  {dadosRelatorio.estatisticas.totalDispensacoes}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">Estoque Crítico</p>
                <p className="text-2xl font-bold text-orange-600">
                  {dadosRelatorio.estatisticas.medicamentosZerados + dadosRelatorio.estatisticas.medicamentosBaixos}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top 10 Medicamentos Mais Movimentados */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top 10 Medicamentos Mais Movimentados</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Medicamento</TableHead>
                <TableHead>Quantidade Movimentada</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dadosRelatorio.topMedicamentos.map((med, idx) => (
                <TableRow key={med.id}>
                  <TableCell className="font-medium">{idx + 1}</TableCell>
                  <TableCell>{med.nome}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{med.quantidade}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {dadosRelatorio.topMedicamentos.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-gray-500">
                    Nenhuma movimentação no período selecionado
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detalhamento de Movimentações */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Detalhamento de Movimentações ({dadosRelatorio.movimentacoes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Medicamento</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>Atendimentos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dadosRelatorio.movimentacoes.slice(0, 100).map((mov) => (
                <TableRow key={mov.id}>
                  <TableCell>
                    {format(new Date(mov.data_movimentacao), "dd/MM/yyyy", { locale: ptBR })}
                  </TableCell>
                  <TableCell className="font-medium">
                    {getNomeMedicamento(mov.medicamento_id)}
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
                  <TableCell>{mov.quantidade}</TableCell>
                  <TableCell className="text-sm">
                    {getNomeUnidade(mov.unidade_id)}
                  </TableCell>
                  <TableCell>
                    {mov.numero_atendimentos ? (
                      <span className="text-blue-600 font-medium">
                        {mov.numero_atendimentos}
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {dadosRelatorio.movimentacoes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                    Nenhuma movimentação encontrada com os filtros selecionados
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {dadosRelatorio.movimentacoes.length > 100 && (
            <p className="text-sm text-gray-500 mt-4 text-center">
              Mostrando 100 de {dadosRelatorio.movimentacoes.length} movimentações. 
              Exporte o CSV para ver todos os dados.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}