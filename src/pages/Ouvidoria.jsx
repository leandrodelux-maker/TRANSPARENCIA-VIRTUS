import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, Mail, MapPin, Send, FileText, MessageSquare, ThumbsUp, AlertCircle, CheckCircle2, Clock, Shield } from "lucide-react";
import { toast } from "sonner";
import PortalHeader from "../components/transparencia/PortalHeader";
import Footer from "../components/transparencia/Footer";
import Acessibilidade from "../components/transparencia/Acessibilidade";

export default function Ouvidoria() {
  const [activeTab, setActiveTab] = useState("nova");
  const [protocolo, setProtocolo] = useState("");
  const [manifestacao, setManifestacao] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: configuracoes = [] } = useQuery({
    queryKey: ["configuracao-transparencia"],
    queryFn: () => base44.entities.ConfiguracaoTransparencia.list(),
  });

  const config = configuracoes[0] || {
    titulo_principal: "Portal de Transparência",
    subtitulo: "Secretaria de Saúde de Moiporá - GO",
    descricao: "Dados públicos para consulta do MP/TCM e cidadãos",
    cor_fundo_topo: "#16a34a",
    cor_texto_topo: "#ffffff",
    cor_fundo_navbar: "#16a34a",
    cor_texto_navbar: "#ffffff",
    cor_tema_principal: "#16a34a",
    logo_url: "",
    logo_largura: 120,
    logo_altura: 120,
  };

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
      setProtocolo(data.protocolo);
      setShowSuccess(true);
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

  const breadcrumb = [
    { label: "Início", href: "/" },
    { label: "Ouvidoria" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Acessibilidade />
      <PortalHeader config={config} breadcrumb={breadcrumb} />

      {/* Page hero */}
      <div className="bg-portal-hero text-white border-b-4 border-amber-400">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Ouvidoria</h1>
          <p className="opacity-90 max-w-2xl">
            Registre sua manifestação e acompanhe o atendimento. Sua voz ajuda a melhorar a saúde pública de Moiporá.
          </p>
        </div>
      </div>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-gray-100 shadow-sm">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6 h-12 rounded-xl [&>button]:rounded-lg [&>button[data-state=active]]:bg-institucional [&>button[data-state=active]]:text-white">
                  <TabsTrigger value="nova">Nova Manifestação</TabsTrigger>
                  <TabsTrigger value="consultar">Consultar Protocolo</TabsTrigger>
                </TabsList>

                <TabsContent value="nova">
                  {showSuccess ? (
                    <div className="text-center py-12 space-y-6">
                      <div className="flex justify-center">
                        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                          <CheckCircle2 className="w-12 h-12 text-institucional" />
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Obrigado pela sua mensagem!</h3>
                        <p className="text-gray-600">
                          Sua solicitação foi recebida com sucesso e será<br />
                          analisada pela nossa equipe.
                        </p>
                      </div>

                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
                        <div className="flex items-start gap-3">
                          <Clock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                          <div className="text-left">
                            <div className="font-semibold text-blue-900 mb-1">Prazo de Resposta</div>
                            <div className="text-sm text-blue-800">
                              Conforme a Lei de Acesso à Informação, você receberá retorno em até 20 dias úteis.
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg max-w-md mx-auto">
                        <strong>Protocolo:</strong> {protocolo}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                        <Button onClick={() => setShowSuccess(false)} className="bg-institucional hover:opacity-90 text-white w-full sm:w-auto">
                          <Send className="w-4 h-4 mr-2" />
                          Enviar nova mensagem
                        </Button>
                        <Button variant="outline" onClick={() => setActiveTab("consultar")} className="w-full sm:w-auto">
                          Voltar à página inicial
                        </Button>
                      </div>
                    </div>
                  ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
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
                        placeholder="Resuma o assunto em poucas palavras"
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

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                    <Button type="submit" className="w-full bg-institucional hover:opacity-90 text-white" disabled={criarManifestacaoMutation.isPending}>
                      <Send className="w-4 h-4 mr-2" />
                      {criarManifestacaoMutation.isPending ? "Enviando..." : "Enviar Manifestação"}
                    </Button>
                  </form>
                  )}
                </TabsContent>

                <TabsContent value="consultar" className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      placeholder="Digite o número do protocolo"
                      value={protocolo}
                      onChange={(e) => setProtocolo(e.target.value.toUpperCase())}
                    />
                    <Button onClick={() => consultarProtocoloMutation.mutate(protocolo)} className="flex-shrink-0">
                      Buscar
                    </Button>
                  </div>

                  {manifestacao && (
                    <Card className="border-green-200">
                      <CardHeader>
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <CardTitle className="text-lg">Protocolo: {manifestacao.protocolo}</CardTitle>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[manifestacao.status]}`}>
                            {statusLabels[manifestacao.status]}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <div className="text-sm font-semibold text-gray-500">Tipo</div>
                          <div className="flex items-center gap-2">
                            {tipoIcons[manifestacao.tipo]}
                            {tipoLabels[manifestacao.tipo] || manifestacao.tipo}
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
            <Card className="border-gray-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Phone className="w-5 h-5 text-institucional" />
                  Contatos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {config.contato_telefone_ouvidoria && (
                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Ouvidoria do SUS</div>
                    <div className="text-sm">{config.contato_telefone_ouvidoria}</div>
                  </div>
                )}
                {config.contato_telefone_principal && (
                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Secretaria de Saúde</div>
                    <div className="text-sm">{config.contato_telefone_principal}</div>
                  </div>
                )}
                {config.contato_email_ouvidoria && (
                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">E-mail</div>
                    <div className="text-sm flex items-center gap-2">
                      <Mail className="w-4 h-4 text-institucional" />
                      {config.contato_email_ouvidoria}
                    </div>
                  </div>
                )}
                {(config.contato_endereco || config.contato_cidade) && (
                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Endereço</div>
                    <div className="text-sm flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-institucional mt-1" />
                      <div>
                        {config.contato_endereco && <>{config.contato_endereco}<br /></>}
                        {config.contato_cidade}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {config.contato_horario_atendimento && (
              <Card className="bg-institucional-soft border-teal-100">
                <CardHeader>
                  <CardTitle className="text-sm">Horário de Atendimento</CardTitle>
                </CardHeader>
                <CardContent className="text-sm whitespace-pre-line">
                  {config.contato_horario_atendimento}
                </CardContent>
              </Card>
            )}

            <Card className="bg-gradient-to-br from-teal-600 to-green-600 text-white border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Prazo de Resposta
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                <p>Conforme a Lei 12.527/2011, as solicitações de informação serão respondidas em até 20 dias, prorrogáveis por mais 10 dias.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer config={config} />
    </div>
  );
}