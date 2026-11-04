import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MessageSquare, Eye, Send, Filter, FileText, ThumbsUp, AlertCircle, Download, Search, Inbox, Clock, CheckCircle2, Archive } from "lucide-react";
import { toast } from "sonner";
import StatCard from "./ui/StatCard";
import StatusBadge from "./ui/StatusBadge";
import PageHeader from "./ui/PageHeader";

const tipoLabels = {
  reclamacao: "Reclamação",
  sugestao: "Sugestão",
  elogio: "Elogio",
  denuncia: "Denúncia",
  solicitacao: "Solicitação",
  informacao: "Pedido de informação (LAI)"
};

const tipoIcons = {
  reclamacao: AlertCircle,
  sugestao: MessageSquare,
  elogio: ThumbsUp,
  denuncia: FileText,
  solicitacao: MessageSquare,
  informacao: FileText
};

const tipoCores = {
  reclamacao: "danger",
  sugestao: "info",
  elogio: "success",
  denuncia: "warning",
  solicitacao: "info",
  informacao: "purple"
};

const statusConfig = {
  pendente: { label: "Nova", status: "warning", icon: Inbox },
  em_analise: { label: "Em Análise", status: "info", icon: Clock },
  respondida: { label: "Respondida", status: "success", icon: CheckCircle2 },
  arquivada: { label: "Arquivada", status: "neutral", icon: Archive }
};

export default function AdminOuvidoria({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedManifestacao, setSelectedManifestacao] = useState(null);
  const [resposta, setResposta] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [search, setSearch] = useState("");

  const queryClient = useQueryClient();

  const { data: manifestacoes = [] } = useQuery({
    queryKey: ["manifestacoes"],
    queryFn: () => base44.entities.Manifestacao.list("-created_date"),
  });

  const { data: user } = useQuery({
    queryKey: ["current-user"],
    queryFn: () => base44.auth.me(),
  });

  const responderMutation = useMutation({
    mutationFn: async ({ id, resposta }) => {
      return await base44.entities.Manifestacao.update(id, {
        resposta,
        status: "respondida",
        data_resposta: new Date().toISOString().split('T')[0],
        respondido_por: user?.email
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manifestacoes"] });
      toast.success("Resposta enviada com sucesso!");
      setDialogOpen(false);
      setResposta("");
      setSelectedManifestacao(null);
    },
  });

  const atualizarStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      return await base44.entities.Manifestacao.update(id, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manifestacoes"] });
      toast.success("Status atualizado!");
    },
  });

  const manifestacoesFiltradas = manifestacoes.filter(m => {
    const statusMatch = filtroStatus === "todas" || m.status === filtroStatus;
    const tipoMatch = filtroTipo === "todos" || m.tipo === filtroTipo;
    const searchMatch = !search ||
      m.assunto?.toLowerCase().includes(search.toLowerCase()) ||
      m.protocolo?.toLowerCase().includes(search.toLowerCase()) ||
      (!m.anonima && m.nome_completo?.toLowerCase().includes(search.toLowerCase()));
    return statusMatch && tipoMatch && searchMatch;
  });

  const estatisticas = {
    total: manifestacoes.length,
    pendentes: manifestacoes.filter(m => m.status === "pendente").length,
    em_analise: manifestacoes.filter(m => m.status === "em_analise").length,
    respondidas: manifestacoes.filter(m => m.status === "respondida").length,
  };

  const handleResponder = (manifestacao) => {
    setSelectedManifestacao(manifestacao);
    setResposta(manifestacao.resposta || "");
    setDialogOpen(true);
  };

  const handleEnviarResposta = () => {
    if (!resposta.trim()) {
      toast.error("Digite uma resposta");
      return;
    }
    responderMutation.mutate({ id: selectedManifestacao.id, resposta });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Ouvidoria" description="Canal de manifestações dos cidadãos — reclamações, sugestões, elogios e denúncias." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Inbox} title="Total" value={estatisticas.total} color="purple" />
        <StatCard icon={Inbox} title="Novas" value={estatisticas.pendentes} color="orange" />
        <StatCard icon={Clock} title="Em Análise" value={estatisticas.em_analise} color="blue" />
        <StatCard icon={CheckCircle2} title="Respondidas" value={estatisticas.respondidas} color="green" />
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              Filtros
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setFiltroStatus("todas");
                setFiltroTipo("todos");
                setSearch("");
              }}
              className="self-start sm:self-auto"
            >
              Limpar Filtros
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-700">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Protocolo, assunto, nome..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-700">Status</Label>
              <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas</SelectItem>
                  <SelectItem value="pendente">Novas</SelectItem>
                  <SelectItem value="em_analise">Em Análise</SelectItem>
                  <SelectItem value="respondida">Respondidas</SelectItem>
                  <SelectItem value="arquivada">Arquivadas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-700">Tipo</Label>
              <Select value={filtroTipo} onValueChange={setFiltroTipo}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="reclamacao">Reclamações</SelectItem>
                  <SelectItem value="sugestao">Sugestões</SelectItem>
                  <SelectItem value="elogio">Elogios</SelectItem>
                  <SelectItem value="denuncia">Denúncias</SelectItem>
                  <SelectItem value="solicitacao">Solicitações</SelectItem>
                  <SelectItem value="informacao">Pedidos de informação</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 border-b">
                <TableHead className="font-semibold text-gray-600">Protocolo</TableHead>
                <TableHead className="font-semibold text-gray-600">Data</TableHead>
                <TableHead className="font-semibold text-gray-600">Tipo</TableHead>
                <TableHead className="font-semibold text-gray-600">Assunto</TableHead>
                <TableHead className="font-semibold text-gray-600">Nome</TableHead>
                <TableHead className="font-semibold text-gray-600">Status</TableHead>
                <TableHead className="font-semibold text-gray-600 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {manifestacoesFiltradas.map((item) => {
                const TipoIcon = tipoIcons[item.tipo];
                const sCfg = statusConfig[item.status] || statusConfig.pendente;
                return (
                  <TableRow key={item.id} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-xs text-gray-600">{item.protocolo}</TableCell>
                    <TableCell className="text-sm text-gray-600 whitespace-nowrap">
                      {new Date(item.created_date).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TipoIcon className="w-4 h-4 text-gray-400 shrink-0" />
                        <span className="text-sm text-gray-700">{tipoLabels[item.tipo]}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-gray-700">{item.assunto}</TableCell>
                    <TableCell className="text-sm text-gray-600 whitespace-nowrap">
                      {item.anonima ? "Anônimo" : item.nome_completo}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={sCfg.status} icon={sCfg.icon}>
                        {sCfg.label}
                      </StatusBadge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 justify-end">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleResponder(item)}
                          title="Ver detalhes e responder"
                          aria-label="Ver detalhes"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {canEdit && item.status !== "arquivada" && (
                          <Select
                            value={item.status}
                            onValueChange={(status) => atualizarStatusMutation.mutate({ id: item.id, status })}
                          >
                            <SelectTrigger className="h-8 w-36 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pendente">Nova</SelectItem>
                              <SelectItem value="em_analise">Em Análise</SelectItem>
                              <SelectItem value="respondida">Respondida</SelectItem>
                              <SelectItem value="arquivada">Arquivar</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes da Manifestação</DialogTitle>
          </DialogHeader>

          {selectedManifestacao && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Protocolo</div>
                  <div className="font-mono text-sm mt-1">{selectedManifestacao.protocolo}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Data de Registro</div>
                  <div className="text-sm mt-1">{new Date(selectedManifestacao.created_date).toLocaleString('pt-BR')}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tipo</div>
                  <div className="flex items-center gap-2 mt-1">
                    {(() => {
                      const TipoIcon = tipoIcons[selectedManifestacao.tipo];
                      return <TipoIcon className="w-4 h-4 text-gray-400" />;
                    })()}
                    <span className="text-sm">{tipoLabels[selectedManifestacao.tipo]}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</div>
                  <div className="mt-1">
                    <StatusBadge status={(statusConfig[selectedManifestacao.status] || {}).status || "neutral"}>
                      {(statusConfig[selectedManifestacao.status] || {}).label || selectedManifestacao.status}
                    </StatusBadge>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Assunto</div>
                <div className="text-sm text-gray-900">{selectedManifestacao.assunto}</div>
              </div>

              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Descrição</div>
                <div className="p-4 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap text-gray-700">
                  {selectedManifestacao.descricao}
                </div>
              </div>

              {!selectedManifestacao.anonima && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nome</div>
                    <div className="text-sm mt-1">{selectedManifestacao.nome_completo}</div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">E-mail</div>
                    <div className="text-sm mt-1">{selectedManifestacao.email || "Não informado"}</div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Telefone</div>
                    <div className="text-sm mt-1">{selectedManifestacao.telefone || "Não informado"}</div>
                  </div>
                </div>
              )}

              {selectedManifestacao.arquivo_url && (
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Arquivo Anexado</div>
                  <a
                    href={selectedManifestacao.arquivo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                  >
                    <Download className="w-4 h-4" />
                    Baixar arquivo
                  </a>
                </div>
              )}

              {canEdit && (
                <div className="border-t pt-4">
                  <Label className="mb-2 block text-xs font-medium text-gray-700">Resposta da Administração</Label>
                  <Textarea
                    value={resposta}
                    onChange={(e) => setResposta(e.target.value)}
                    rows={5}
                    placeholder="Digite sua resposta à manifestação..."
                    className="mb-3"
                  />
                  <div className="flex flex-col sm:flex-row justify-end gap-3">
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleEnviarResposta}
                      className="bg-green-600 hover:bg-green-700"
                      disabled={responderMutation.isPending}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {responderMutation.isPending ? "Enviando..." : "Enviar Resposta"}
                    </Button>
                  </div>
                </div>
              )}

              {selectedManifestacao.resposta && !canEdit && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="text-sm font-semibold text-green-700 mb-2">Resposta Enviada</div>
                  <div className="text-sm whitespace-pre-wrap text-gray-700">{selectedManifestacao.resposta}</div>
                  <div className="text-xs text-gray-500 mt-2">
                    Respondido em: {new Date(selectedManifestacao.data_resposta).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}