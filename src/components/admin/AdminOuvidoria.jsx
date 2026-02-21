import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Eye, Send, Filter, FileText, ThumbsUp, AlertCircle, Download } from "lucide-react";
import { toast } from "sonner";

export default function AdminOuvidoria({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedManifestacao, setSelectedManifestacao] = useState(null);
  const [resposta, setResposta] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todos");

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
    return statusMatch && tipoMatch;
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

  const tipoLabels = {
    reclamacao: "Reclamação",
    sugestao: "Sugestão",
    elogio: "Elogio",
    denuncia: "Denúncia"
  };

  const statusLabels = {
    pendente: "Pendente",
    em_analise: "Em Análise",
    respondida: "Respondida",
    arquivada: "Arquivada"
  };

  const statusColors = {
    pendente: "bg-yellow-100 text-yellow-800",
    em_analise: "bg-blue-100 text-blue-800",
    respondida: "bg-green-100 text-green-800",
    arquivada: "bg-gray-100 text-gray-800"
  };

  const tipoIcons = {
    reclamacao: <AlertCircle className="w-4 h-4 text-red-500" />,
    sugestao: <MessageSquare className="w-4 h-4 text-blue-500" />,
    elogio: <ThumbsUp className="w-4 h-4 text-green-500" />,
    denuncia: <FileText className="w-4 h-4 text-orange-500" />
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Ouvidoria - Canal de Manifestações</h2>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Total de Manifestações</div>
            <div className="text-2xl font-bold">{estatisticas.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Pendentes</div>
            <div className="text-2xl font-bold text-yellow-600">{estatisticas.pendentes}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Em Análise</div>
            <div className="text-2xl font-bold text-blue-600">{estatisticas.em_analise}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600">Respondidas</div>
            <div className="text-2xl font-bold text-green-600">{estatisticas.respondidas}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                setFiltroStatus("todas");
                setFiltroTipo("todos");
              }}
            >
              Limpar Filtros
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Status</Label>
              <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas</SelectItem>
                  <SelectItem value="pendente">Pendentes</SelectItem>
                  <SelectItem value="em_analise">Em Análise</SelectItem>
                  <SelectItem value="respondida">Respondidas</SelectItem>
                  <SelectItem value="arquivada">Arquivadas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tipo</Label>
              <Select value={filtroTipo} onValueChange={setFiltroTipo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="reclamacao">Reclamações</SelectItem>
                  <SelectItem value="sugestao">Sugestões</SelectItem>
                  <SelectItem value="elogio">Elogios</SelectItem>
                  <SelectItem value="denuncia">Denúncias</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Protocolo</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Assunto</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {manifestacoesFiltradas.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-xs">{item.protocolo}</TableCell>
                  <TableCell className="text-sm">
                    {new Date(item.created_date).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {tipoIcons[item.tipo]}
                      <span className="text-sm capitalize">{tipoLabels[item.tipo]}</span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{item.assunto}</TableCell>
                  <TableCell className="text-sm">
                    {item.anonima ? "Anônimo" : item.nome_completo}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[item.status]}>
                      {statusLabels[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        onClick={() => handleResponder(item)}
                        title="Ver detalhes e responder"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {canEdit && item.status !== "arquivada" && (
                        <Select
                          value={item.status}
                          onValueChange={(status) => atualizarStatusMutation.mutate({ id: item.id, status })}
                        >
                          <SelectTrigger className="h-8 w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pendente">Pendente</SelectItem>
                            <SelectItem value="em_analise">Em Análise</SelectItem>
                            <SelectItem value="respondida">Respondida</SelectItem>
                            <SelectItem value="arquivada">Arquivar</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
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
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="text-sm font-semibold text-gray-600">Protocolo</div>
                  <div className="font-mono">{selectedManifestacao.protocolo}</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-600">Data de Registro</div>
                  <div>{new Date(selectedManifestacao.created_date).toLocaleString('pt-BR')}</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-600">Tipo</div>
                  <div className="flex items-center gap-2 capitalize">
                    {tipoIcons[selectedManifestacao.tipo]}
                    {tipoLabels[selectedManifestacao.tipo]}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-600">Status</div>
                  <Badge className={statusColors[selectedManifestacao.status]}>
                    {statusLabels[selectedManifestacao.status]}
                  </Badge>
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-600 mb-2">Assunto</div>
                <div>{selectedManifestacao.assunto}</div>
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-600 mb-2">Descrição</div>
                <div className="p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {selectedManifestacao.descricao}
                </div>
              </div>

              {!selectedManifestacao.anonima && (
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm font-semibold text-gray-600">Nome</div>
                    <div>{selectedManifestacao.nome_completo}</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-600">E-mail</div>
                    <div>{selectedManifestacao.email || "Não informado"}</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-600">Telefone</div>
                    <div>{selectedManifestacao.telefone || "Não informado"}</div>
                  </div>
                </div>
              )}

              {selectedManifestacao.arquivo_url && (
                <div>
                  <div className="text-sm font-semibold text-gray-600 mb-2">Arquivo Anexado</div>
                  <a
                    href={selectedManifestacao.arquivo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-600 hover:underline"
                  >
                    <Download className="w-4 h-4" />
                    Baixar arquivo
                  </a>
                </div>
              )}

              {canEdit && (
                <div className="border-t pt-4">
                  <Label className="mb-2 block">Resposta da Administração</Label>
                  <Textarea
                    value={resposta}
                    onChange={(e) => setResposta(e.target.value)}
                    rows={5}
                    placeholder="Digite sua resposta à manifestação..."
                    className="mb-3"
                  />
                  <div className="flex justify-end gap-3">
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
                  <div className="whitespace-pre-wrap">{selectedManifestacao.resposta}</div>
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