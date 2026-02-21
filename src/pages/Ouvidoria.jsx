import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, Mail, MapPin, Send, FileText, MessageSquare, ThumbsUp, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import TopNavbar from "../components/transparencia/TopNavbar";
import Footer from "../components/transparencia/Footer";
import Acessibilidade from "../components/transparencia/Acessibilidade";

export default function Ouvidoria() {
  const [activeTab, setActiveTab] = useState("nova");
  const [protocolo, setProtocolo] = useState("");
  const [manifestacao, setManifestacao] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    tipo: "reclamacao",
    assunto: "",
    descricao: "",
    anonima: false,
    nome_completo: "",
    email: "",
    telefone: "",
    arquivo_url: ""
  });

  const criarManifestacaoMutation = useMutation({
    mutationFn: async (data) => {
      const protocoloGerado = `OUV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      return await base44.entities.Manifestacao.create({
        ...data,
        protocolo: protocoloGerado,
        status: "pendente"
      });
    },
    onSuccess: (data) => {
      toast.success(`Manifestação registrada! Protocolo: ${data.protocolo}`);
      setProtocolo(data.protocolo);
      setActiveTab("consultar");
      resetForm();
    }
  });

  const consultarProtocoloMutation = useMutation({
    mutationFn: async (prot) => {
      const result = await base44.entities.Manifestacao.filter({ protocolo: prot });
      return result[0];
    },
    onSuccess: (data) => {
      if (data) {
        setManifestacao(data);
        toast.success("Manifestação encontrada!");
      } else {
        toast.error("Protocolo não encontrado");
        setManifestacao(null);
      }
    }
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Arquivo muito grande. Máximo 5MB");
      return;
    }

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, arquivo_url: file_url });
      toast.success("Arquivo anexado com sucesso!");
    } catch (error) {
      toast.error("Erro ao anexar arquivo");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.anonima && (!formData.nome_completo || !formData.email)) {
      toast.error("Preencha nome e e-mail ou marque como anônima");
      return;
    }

    const dados = { ...formData };
    if (formData.anonima) {
      dados.nome_completo = "Anônimo";
      dados.email = "";
      dados.telefone = "";
    }

    criarManifestacaoMutation.mutate(dados);
  };

  const resetForm = () => {
    setFormData({
      tipo: "reclamacao",
      assunto: "",
      descricao: "",
      anonima: false,
      nome_completo: "",
      email: "",
      telefone: "",
      arquivo_url: ""
    });
  };

  const tipoIcons = {
    reclamacao: <AlertCircle className="w-5 h-5" />,
    sugestao: <MessageSquare className="w-5 h-5" />,
    elogio: <ThumbsUp className="w-5 h-5" />,
    denuncia: <FileText className="w-5 h-5" />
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Acessibilidade />
      <TopNavbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-green-700 mb-2">Ouvidoria</h1>
          <p className="text-gray-600">Registre sua manifestação e acompanhe o atendimento</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="nova">Nova Manifestação</TabsTrigger>
                  <TabsTrigger value="consultar">Consultar Protocolo</TabsTrigger>
                </TabsList>

                <TabsContent value="nova">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="text-sm font-semibold mb-3">Registrar Nova Manifestação</div>

                    <div>
                      <Label>Tipo de Manifestação</Label>
                      <Select value={formData.tipo} onValueChange={(v) => setFormData({ ...formData, tipo: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="reclamacao">Reclamação</SelectItem>
                          <SelectItem value="sugestao">Sugestão</SelectItem>
                          <SelectItem value="elogio">Elogio</SelectItem>
                          <SelectItem value="denuncia">Denúncia</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Assunto</Label>
                      <Input
                        placeholder="Resumo o assunto em poucas palavras"
                        value={formData.assunto}
                        onChange={(e) => setFormData({ ...formData, assunto: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <Label>Descrição Detalhada</Label>
                      <Textarea
                        placeholder="Descreva sua manifestação com o máximo de detalhes possível"
                        value={formData.descricao}
                        onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                        rows={5}
                        required
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={formData.anonima}
                        onCheckedChange={(checked) => setFormData({ ...formData, anonima: checked })}
                      />
                      <Label className="cursor-pointer" onClick={() => setFormData({ ...formData, anonima: !formData.anonima })}>
                        Manifestação Anônima
                      </Label>
                    </div>

                    {!formData.anonima && (
                      <>
                        <div>
                          <Label>Nome Completo</Label>
                          <Input
                            value={formData.nome_completo}
                            onChange={(e) => setFormData({ ...formData, nome_completo: e.target.value })}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>E-mail</Label>
                            <Input
                              type="email"
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>Telefone</Label>
                            <Input
                              value={formData.telefone}
                              onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <Label>Anexar Arquivo (opcional)</Label>
                      <div className="border-2 border-dashed rounded-lg p-6 text-center">
                        <input
                          type="file"
                          onChange={handleFileUpload}
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.jpg,.jpeg,.png"
                          className="hidden"
                          id="file-upload"
                          disabled={uploading}
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                          <div className="text-gray-500 mb-2">
                            {uploading ? "Enviando..." : "Clique para enviar um arquivo (máx. 5MB)"}
                          </div>
                          <div className="text-xs text-gray-400">PDF, DOC, XLS, ZIP, JPG, PNG</div>
                        </label>
                        {formData.arquivo_url && (
                          <div className="mt-2 text-sm text-green-600">✓ Arquivo anexado</div>
                        )}
                      </div>
                    </div>

                    <Button type="submit" className="w-full bg-green-700 hover:bg-green-800" disabled={criarManifestacaoMutation.isPending}>
                      <Send className="w-4 h-4 mr-2" />
                      {criarManifestacaoMutation.isPending ? "Enviando..." : "Enviar Manifestação"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="consultar" className="space-y-4">
                  <div className="text-sm font-semibold mb-3">Consultar Protocolo</div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Digite o número do protocolo"
                      value={protocolo}
                      onChange={(e) => setProtocolo(e.target.value.toUpperCase())}
                    />
                    <Button onClick={() => consultarProtocoloMutation.mutate(protocolo)}>
                      Buscar
                    </Button>
                  </div>

                  {manifestacao && (
                    <Card className="border-green-200">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">Protocolo: {manifestacao.protocolo}</CardTitle>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[manifestacao.status]}`}>
                            {statusLabels[manifestacao.status]}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <div className="text-sm font-semibold text-gray-500">Tipo</div>
                          <div className="flex items-center gap-2 capitalize">
                            {tipoIcons[manifestacao.tipo]}
                            {manifestacao.tipo}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-500">Assunto</div>
                          <div>{manifestacao.assunto}</div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-500">Descrição</div>
                          <div className="text-sm">{manifestacao.descricao}</div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-500">Data de Registro</div>
                          <div className="text-sm">{new Date(manifestacao.created_date).toLocaleString('pt-BR')}</div>
                        </div>
                        {manifestacao.resposta && (
                          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="text-sm font-semibold text-green-700 mb-2">Resposta da Administração</div>
                            <div className="text-sm">{manifestacao.resposta}</div>
                            {manifestacao.data_resposta && (
                              <div className="text-xs text-gray-500 mt-2">
                                Respondido em: {new Date(manifestacao.data_resposta).toLocaleDateString('pt-BR')}
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Phone className="w-5 h-5 text-green-600" />
                  Contatos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-semibold text-gray-600 mb-1">Ouvidoria do SUS</div>
                  <div className="text-sm">136</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-600 mb-1">Secretaria de Saúde</div>
                  <div className="text-sm">(62) 3000-0000</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-600 mb-1">E-mail</div>
                  <div className="text-sm flex items-center gap-2">
                    <Mail className="w-4 h-4 text-green-600" />
                    ouvidoria@moipora.go.gov.br
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-600 mb-1">Endereço</div>
                  <div className="text-sm flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-green-600 mt-1" />
                    <div>
                      Secretaria Municipal de Saúde<br />
                      Centro, Moiporá - GO
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-50 border-green-200">
              <CardHeader>
                <CardTitle className="text-sm">Horário de Atendimento</CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                <div>Segunda a Sexta-feira</div>
                <div className="font-semibold">08:00 às 17:00</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}