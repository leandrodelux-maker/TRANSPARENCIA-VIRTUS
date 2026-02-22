import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Shield, Search, Calendar, User, FileText, Eye, Filter, Download, Clock } from "lucide-react";
import { format, startOfDay, endOfDay, subDays, subWeeks, subMonths, startOfWeek, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

const MODULOS = [
  { value: "todos", label: "Todos os Módulos" },
  { value: "unidades", label: "Unidades" },
  { value: "funcionarios", label: "Funcionários" },
  { value: "veiculos", label: "Veículos" },
  { value: "viagens", label: "Viagens" },
  { value: "finalidades", label: "Finalidades" },
  { value: "manutencoes", label: "Manutenções" },
  { value: "escalas", label: "Escalas" },
  { value: "medicamentos", label: "Medicamentos" },
  { value: "movimentacoes", label: "Movimentações" },
  { value: "usuarios", label: "Usuários" },
  { value: "perfis", label: "Perfis" },
];

const ACOES = [
  { value: "todas", label: "Todas as Ações" },
  { value: "criar", label: "Criar" },
  { value: "editar", label: "Editar" },
  { value: "excluir", label: "Excluir" },
  { value: "aprovar", label: "Aprovar" },
  { value: "rejeitar", label: "Rejeitar" },
  { value: "ativar", label: "Ativar" },
  { value: "desativar", label: "Desativar" },
];

const PERIODOS = [
  { value: "todos", label: "Todos" },
  { value: "hoje", label: "Hoje" },
  { value: "ontem", label: "Ontem" },
  { value: "ultimos7dias", label: "Últimos 7 dias" },
  { value: "ultimos30dias", label: "Últimos 30 dias" },
  { value: "estasemana", label: "Esta semana" },
  { value: "estemes", label: "Este mês" },
  { value: "personalizado", label: "Personalizado" },
];

export default function AdminAuditoria() {
  const [filtros, setFiltros] = useState({
    modulo: "todos",
    acao: "todas",
    usuario: "",
    periodo: "todos",
    dataInicio: "",
    dataFim: "",
    busca: "",
  });
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [logSelecionado, setLogSelecionado] = useState(null);

  const aplicarPeriodo = (periodo) => {
    const hoje = new Date();
    let dataInicio = "";
    let dataFim = "";

    switch (periodo) {
      case "hoje":
        dataInicio = format(startOfDay(hoje), "yyyy-MM-dd");
        dataFim = format(endOfDay(hoje), "yyyy-MM-dd");
        break;
      case "ontem":
        const ontem = subDays(hoje, 1);
        dataInicio = format(startOfDay(ontem), "yyyy-MM-dd");
        dataFim = format(endOfDay(ontem), "yyyy-MM-dd");
        break;
      case "ultimos7dias":
        dataInicio = format(subDays(hoje, 7), "yyyy-MM-dd");
        dataFim = format(hoje, "yyyy-MM-dd");
        break;
      case "ultimos30dias":
        dataInicio = format(subDays(hoje, 30), "yyyy-MM-dd");
        dataFim = format(hoje, "yyyy-MM-dd");
        break;
      case "estasemana":
        dataInicio = format(startOfWeek(hoje, { weekStartsOn: 0 }), "yyyy-MM-dd");
        dataFim = format(hoje, "yyyy-MM-dd");
        break;
      case "estemes":
        dataInicio = format(startOfMonth(hoje), "yyyy-MM-dd");
        dataFim = format(hoje, "yyyy-MM-dd");
        break;
      default:
        dataInicio = "";
        dataFim = "";
    }

    setFiltros(prev => ({ ...prev, periodo, dataInicio, dataFim }));
  };

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["auditoria", filtros],
    queryFn: async () => {
      let query = {};
      
      if (filtros.modulo !== "todos") {
        query.modulo = filtros.modulo;
      }
      
      if (filtros.acao !== "todas") {
        query.acao = filtros.acao;
      }

      const logs = await base44.entities.LogAuditoria.filter(query, "-created_date", 1000);
      
      let filtrados = logs;

      if (filtros.usuario) {
        filtrados = filtrados.filter(log => 
          log.usuario_email?.toLowerCase().includes(filtros.usuario.toLowerCase()) ||
          log.usuario_nome?.toLowerCase().includes(filtros.usuario.toLowerCase())
        );
      }

      if (filtros.dataInicio) {
        const dataInicio = new Date(filtros.dataInicio);
        filtrados = filtrados.filter(log => new Date(log.created_date) >= dataInicio);
      }

      if (filtros.dataFim) {
        const dataFim = new Date(filtros.dataFim);
        dataFim.setHours(23, 59, 59);
        filtrados = filtrados.filter(log => new Date(log.created_date) <= dataFim);
      }

      if (filtros.busca) {
        filtrados = filtrados.filter(log =>
          log.registro_descricao?.toLowerCase().includes(filtros.busca.toLowerCase()) ||
          log.registro_id?.toLowerCase().includes(filtros.busca.toLowerCase()) ||
          log.detalhes?.toLowerCase().includes(filtros.busca.toLowerCase())
        );
      }

      return filtrados;
    },
  });

  const { data: usuarios = [] } = useQuery({
    queryKey: ["usuarios-auditoria"],
    queryFn: () => base44.entities.User.list(),
  });

  const exportarCSV = () => {
    const headers = ["Data/Hora", "Usuário", "Email", "Ação", "Módulo", "Registro", "Entidade", "Detalhes", "Dados Anteriores", "Dados Novos"];
    const rows = logs.map(log => [
      format(new Date(log.created_date), "dd/MM/yyyy HH:mm:ss", { locale: ptBR }),
      log.usuario_nome,
      log.usuario_email,
      log.acao,
      log.modulo,
      log.registro_descricao || log.registro_id,
      log.entidade,
      log.detalhes || "",
      log.dados_anteriores ? JSON.stringify(log.dados_anteriores) : "",
      log.dados_novos ? JSON.stringify(log.dados_novos) : "",
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `auditoria_${format(new Date(), "yyyyMMdd_HHmmss")}.csv`;
    a.click();
  };

  const limparFiltros = () => {
    setFiltros({
      modulo: "todos",
      acao: "todas",
      usuario: "",
      periodo: "todos",
      dataInicio: "",
      dataFim: "",
      busca: "",
    });
  };

  const verDetalhes = (log) => {
    setLogSelecionado(log);
    setDetalhesOpen(true);
  };

  const getAcaoColor = (acao) => {
    const colors = {
      criar: "bg-green-100 text-green-800 border-green-300",
      editar: "bg-blue-100 text-blue-800 border-blue-300",
      excluir: "bg-red-100 text-red-800 border-red-300",
      aprovar: "bg-emerald-100 text-emerald-800 border-emerald-300",
      rejeitar: "bg-orange-100 text-orange-800 border-orange-300",
      ativar: "bg-cyan-100 text-cyan-800 border-cyan-300",
      desativar: "bg-gray-100 text-gray-800 border-gray-300",
    };
    return colors[acao] || "bg-gray-100 text-gray-800";
  };

  const renderComparacao = (dadosAnteriores, dadosNovos) => {
    if (!dadosAnteriores || !dadosNovos) return null;

    const camposAlterados = {};
    Object.keys(dadosNovos).forEach(key => {
      if (JSON.stringify(dadosAnteriores[key]) !== JSON.stringify(dadosNovos[key])) {
        camposAlterados[key] = {
          antes: dadosAnteriores[key],
          depois: dadosNovos[key]
        };
      }
    });

    if (Object.keys(camposAlterados).length === 0) return null;

    return (
      <div className="space-y-3">
        {Object.entries(camposAlterados).map(([campo, valores]) => (
          <Card key={campo} className="bg-gray-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="font-mono text-xs">{campo}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-red-600 mb-1 block">Antes</Label>
                  <div className="bg-red-50 border border-red-200 rounded p-2 text-sm">
                    {typeof valores.antes === 'object' ? (
                      <pre className="text-xs overflow-auto">{JSON.stringify(valores.antes, null, 2)}</pre>
                    ) : (
                      <span>{String(valores.antes || '-')}</span>
                    )}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-green-600 mb-1 block">Depois</Label>
                  <div className="bg-green-50 border border-green-200 rounded p-2 text-sm">
                    {typeof valores.depois === 'object' ? (
                      <pre className="text-xs overflow-auto">{JSON.stringify(valores.depois, null, 2)}</pre>
                    ) : (
                      <span>{String(valores.depois || '-')}</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const estatisticas = {
    total: logs.length,
    criacao: logs.filter(l => l.acao === "criar").length,
    edicao: logs.filter(l => l.acao === "editar").length,
    exclusao: logs.filter(l => l.acao === "excluir").length,
    usuarios_ativos: [...new Set(logs.map(l => l.usuario_email))].length,
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Shield className="w-6 h-6 text-red-600" />
              Log de Auditoria
            </h2>
            <p className="text-sm text-gray-600">
              Rastreamento completo de todas as ações realizadas no sistema
            </p>
          </div>
          <Button onClick={exportarCSV} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Total de Logs</p>
            <p className="text-2xl font-bold">{estatisticas.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Criações</p>
            <p className="text-2xl font-bold text-green-600">{estatisticas.criacao}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Edições</p>
            <p className="text-2xl font-bold text-blue-600">{estatisticas.edicao}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Exclusões</p>
            <p className="text-2xl font-bold text-red-600">{estatisticas.exclusao}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Usuários Ativos</p>
            <p className="text-2xl font-bold text-purple-600">{estatisticas.usuarios_ativos}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filtros de Busca
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Filtros rápidos de período */}
            <div>
              <Label className="mb-2 block">Período</Label>
              <div className="flex flex-wrap gap-2">
                {PERIODOS.map(p => (
                  <Button
                    key={p.value}
                    size="sm"
                    variant={filtros.periodo === p.value ? "default" : "outline"}
                    onClick={() => aplicarPeriodo(p.value)}
                    className="gap-1"
                  >
                    <Clock className="w-3 h-3" />
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Módulo</Label>
                <Select value={filtros.modulo} onValueChange={(value) => setFiltros({ ...filtros, modulo: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MODULOS.map(mod => (
                      <SelectItem key={mod.value} value={mod.value}>{mod.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Ação</Label>
                <Select value={filtros.acao} onValueChange={(value) => setFiltros({ ...filtros, acao: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACOES.map(acao => (
                      <SelectItem key={acao.value} value={acao.value}>{acao.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Usuário</Label>
                <Input
                  placeholder="Nome ou email..."
                  value={filtros.usuario}
                  onChange={(e) => setFiltros({ ...filtros, usuario: e.target.value })}
                />
              </div>

              {filtros.periodo === "personalizado" && (
                <>
                  <div>
                    <Label>Data Início</Label>
                    <Input
                      type="date"
                      value={filtros.dataInicio}
                      onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label>Data Fim</Label>
                    <Input
                      type="date"
                      value={filtros.dataFim}
                      onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div>
                <Label>Busca Geral</Label>
                <Input
                  placeholder="Buscar em registros..."
                  value={filtros.busca}
                  onChange={(e) => setFiltros({ ...filtros, busca: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={limparFiltros}>
                Limpar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de Logs */}
      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <p className="text-center text-gray-500 py-8">Carregando logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Nenhum log encontrado</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Ação</TableHead>
                  <TableHead>Módulo</TableHead>
                  <TableHead>Registro</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        {format(new Date(log.created_date), "dd/MM/yyyy", { locale: ptBR })}
                      </div>
                      <div className="text-xs text-gray-500">
                        {format(new Date(log.created_date), "HH:mm:ss", { locale: ptBR })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium">{log.usuario_nome}</p>
                          <p className="text-xs text-gray-500">{log.usuario_email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getAcaoColor(log.acao)}>
                        {log.acao}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {log.modulo}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium">{log.registro_descricao || "-"}</p>
                        <p className="text-xs text-gray-500">{log.entidade}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => verDetalhes(log)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Detalhes */}
      <Dialog open={detalhesOpen} onOpenChange={setDetalhesOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Detalhes do Log de Auditoria
            </DialogTitle>
          </DialogHeader>

          {logSelecionado && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Data/Hora</Label>
                    <p className="text-sm font-medium">
                      {format(new Date(logSelecionado.created_date), "dd/MM/yyyy 'às' HH:mm:ss", { locale: ptBR })}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Usuário</Label>
                    <p className="text-sm font-medium">{logSelecionado.usuario_nome}</p>
                    <p className="text-xs text-gray-500">{logSelecionado.usuario_email}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Ação</Label>
                    <Badge className={getAcaoColor(logSelecionado.acao)}>
                      {logSelecionado.acao}
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Módulo</Label>
                    <Badge variant="outline">{logSelecionado.modulo}</Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Registro</Label>
                    <p className="text-sm font-medium">{logSelecionado.registro_descricao || "-"}</p>
                    <p className="text-xs text-gray-500">ID: {logSelecionado.registro_id}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Entidade</Label>
                    <p className="text-sm font-medium">{logSelecionado.entidade}</p>
                  </CardContent>
                </Card>
              </div>

              {logSelecionado.detalhes && (
                <Card>
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Detalhes</Label>
                    <p className="text-sm mt-1">{logSelecionado.detalhes}</p>
                  </CardContent>
                </Card>
              )}

              {logSelecionado.acao === "editar" && (
                <div>
                  <h3 className="font-semibold mb-3">Alterações Realizadas</h3>
                  {renderComparacao(logSelecionado.dados_anteriores, logSelecionado.dados_novos)}
                </div>
              )}

              {(logSelecionado.acao === "criar" && logSelecionado.dados_novos) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Dados do Registro Criado</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto max-h-64">
                      {JSON.stringify(logSelecionado.dados_novos, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              )}

              {(logSelecionado.acao === "excluir" && logSelecionado.dados_anteriores) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Dados do Registro Excluído</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto max-h-64">
                      {JSON.stringify(logSelecionado.dados_anteriores, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <Button onClick={() => setDetalhesOpen(false)}>Fechar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}