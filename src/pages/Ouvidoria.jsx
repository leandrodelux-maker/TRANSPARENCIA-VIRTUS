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
import { Phone, Mail, MapPin, Send, FileText, MessageSquare, ThumbsUp, AlertCircle, CheckCircle2, Clock, Shield, Home, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import TopNavbar from "../components/transparencia/TopNavbar";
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
    staleTime: 1000 * 60 * 10,
    cacheTime: 1000 * 60 * 30,
  });

  const config = configuracoes[0] || {
    titulo_principal: "Portal de Transparência",
    subtitulo: "Secretaria de Saúde de Moiporá - GO",
    descricao: "Dados públicos para consulta do MP/TCM e cidadãos",
    cor_fundo_topo: "#16a34a",
    cor_texto_topo: "#ffffff",
    cor_fundo_navbar: "#16a34a",
    cor_texto_navbar: "#ffffff",
    cor_botoes_header: "#ffffff",
    cor_texto_botoes_header: "#16a34a",
    logo_url: "",
    logo_largura: 120,
    logo_altura: 120,
    botao1_nome: "Portal da Transparência",
    botao1_url: "",
    botao2_nome: "Site Oficial do Município",
    botao2_url: ""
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <Acessibilidade />
      <TopNavbar config={config} />
      
      {/* Header igual ao da página de Transparência */}
      <div
        className="text-white py-8 shadow-lg"
        style={{
          backgroundColor: config.cor_fundo_topo,
          color: config.cor_texto_topo
        }}>
        <div className="container mx-auto px-6">
          <div className="flex items-start justify-between gap-6">
            {/* Logo e Textos */}
            <div className="flex items-center gap-6">
              {config.logo_url &&
                <img
                  src={config.logo_url}
                  alt="Logo"
                  loading="lazy"
                  style={{
                    width: `${config.logo_largura}px`,
                    height: `${config.logo_altura}px`,
                    objectFit: "contain"
                  }}
                  className="flex-shrink-0" />
              }
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">Ouvidoria</h1>
                <p className="text-lg opacity-90">
                  {config.subtitulo}
                </p>
                <p className="text-sm mt-2 opacity-80">
                  Registre sua manifestação e acompanhe o atendimento
                </p>
              </div>
            </div>

            {/* Botão Voltar e Botões Externos */}
            <div className="flex flex-col gap-3 flex-shrink-0">
              {/* Botão Voltar para Home */}
              <Link to={createPageUrl("Transparencia")}>
                <Button
                  variant="outline"
                  className="w-full hover:opacity-90"
                  style={{
                    backgroundColor: config.cor_botoes_header || "#ffffff",
                    color: config.cor_texto_botoes_header || "#16a34a",
                    borderColor: config.cor_botoes_header || "#ffffff"
                  }}>
                  <Home className="w-4 h-4 mr-2" />
                  Voltar para a Página Inicial
                </Button>
              </Link>

              {/* Botões Externos */}
              <div className="flex gap-3">
                {config.botao1_url &&
                  <Button
                    className="hover:opacity-90"
                    style={{
                      backgroundColor: config.cor_botoes_header || "#ffffff",
                      color: config.cor_texto_botoes_header || "#16a34a",
                      borderColor: config.cor_botoes_header || "#ffffff"
                    }}
                    onClick={() => window.open(config.botao1_url, "_blank")}>
                    {config.botao1_nome}
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                }
                {config.botao2_url &&
                  <Button
                    className="hover:opacity-90"
                    style={{
                      backgroundColor: config.cor_botoes_header || "#ffffff",
                      color: config.cor_texto_botoes_header || "#16a34a",
                      borderColor: config.cor_botoes_header || "#ffffff"
                    }}
                    onClick={() => window.open(config.botao2_url, "_blank")}>
                    {config.botao2_nome}
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="nova">Nova Manifestação</TabsTrigger>
                  <TabsTrigger value="consultar">Consultar Protocolo</TabsTrigger>
                </TabsList>

                <TabsContent value="nova">
                  {showSuccess ? (
                    <div className="text-center py-12 space-y-6">
                      <div className="flex justify-center">
                        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                          <CheckCircle2 className="w-12 h-12 text-green-600" />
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

                      <div className="flex gap-3 justify-center pt-4">
                        <Button 
                          onClick={() => setShowSuccess(false)}
                          className="bg-green-700 hover:bg-green-800"
                        >
                          <Send className="w-4 h-4 mr-2" />
                          Enviar nova mensagem
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => setActiveTab("consultar")}
                        >
                          Voltar à página inicial
                        </Button>
                      </div>
                    </div>
                  ) : (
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
                  )}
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
                      <Mail className="w-4 h-4 text-green-600" />
                      {config.contato_email_ouvidoria}
                    </div>
                  </div>
                )}
                {(config.contato_endereco || config.contato_cidade) && (
                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Endereço</div>
                    <div className="text-sm flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-green-600 mt-1" />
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
              <Card className="bg-green-50 border-green-200">
                <CardHeader>
                  <CardTitle className="text-sm">Horário de Atendimento</CardTitle>
                </CardHeader>
                <CardContent className="text-sm whitespace-pre-line">
                  {config.contato_horario_atendimento}
                </CardContent>
              </Card>
            )}

            <Card className="bg-gradient-to-br from-teal-600 to-blue-600 text-white border-0">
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