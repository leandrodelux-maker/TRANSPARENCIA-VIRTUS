import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, Upload, Eye, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminConfiguracaoTransparencia() {
  const queryClient = useQueryClient();
  const [uploadingLogo, setUploadingLogo] = useState(false);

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
    logo_url: "",
    logo_largura: 120,
    logo_altura: 120,
    botao1_nome: "Portal da Transparência",
    botao1_url: "",
    botao2_nome: "Site Oficial do Município",
    botao2_url: "",
    topnav_link1_nome: "Mapa do Site",
    topnav_link1_url: "#",
    topnav_link2_nome: "Telefones",
    topnav_link2_url: "#",
    topnav_link3_nome: "Ouvidoria",
    topnav_link3_url: "/Ouvidoria",
    topnav_link4_nome: "Acessibilidade",
    topnav_link4_url: "/Acessibilidade",
    redes_facebook: "",
    redes_instagram: "",
    redes_youtube: "",
    footer_logo_url: "",
    footer_texto_copyright: "© 2026 Prefeitura Municipal - Todos os direitos reservados.",
    footer_secao1_titulo: "SERVIÇOS",
    footer_secao1_links: [],
    footer_secao2_titulo: "TRANSPARÊNCIA",
    footer_secao2_links: [],
    footer_secao3_titulo: "INSTITUCIONAL",
    footer_secao3_links: [],
    footer_link_politica_privacidade: "",
    footer_link_mapa_site: "",
    footer_link_acessibilidade: "/Acessibilidade"
  };

  const [formData, setFormData] = useState(config);

  React.useEffect(() => {
    if (configuracoes[0]) {
      setFormData(configuracoes[0]);
    }
  }, [configuracoes]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (configuracoes[0]) {
        return base44.entities.ConfiguracaoTransparencia.update(configuracoes[0].id, data);
      } else {
        return base44.entities.ConfiguracaoTransparencia.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["configuracao-transparencia"]);
      toast.success("Configurações salvas com sucesso!");
    },
  });

  const handleSave = () => {
    saveMutation.mutate(formData);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, logo_url: file_url });
      toast.success("Logo carregado com sucesso!");
    } catch (error) {
      toast.error("Erro ao carregar logo");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleFooterLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, footer_logo_url: file_url });
      toast.success("Logo do footer carregado com sucesso!");
    } catch (error) {
      toast.error("Erro ao carregar logo");
    } finally {
      setUploadingLogo(false);
    }
  };

  const addFooterLink = (secao) => {
    const links = [...(formData[`footer_secao${secao}_links`] || [])];
    links.push({ nome: "", url: "" });
    setFormData({ ...formData, [`footer_secao${secao}_links`]: links });
  };

  const removeFooterLink = (secao, index) => {
    const links = [...(formData[`footer_secao${secao}_links`] || [])];
    links.splice(index, 1);
    setFormData({ ...formData, [`footer_secao${secao}_links`]: links });
  };

  const updateFooterLink = (secao, index, field, value) => {
    const links = [...(formData[`footer_secao${secao}_links`] || [])];
    links[index][field] = value;
    setFormData({ ...formData, [`footer_secao${secao}_links`]: links });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Configuração do Portal da Transparência</h2>
        <p className="text-sm text-gray-600 mt-1">
          Personalize textos, cores, logo, botões, navbar e footer do portal público
        </p>
      </div>

      <Tabs defaultValue="cabecalho" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="cabecalho">Cabeçalho</TabsTrigger>
          <TabsTrigger value="navbar">Navbar Superior</TabsTrigger>
          <TabsTrigger value="contatos">Contatos</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
        </TabsList>

        <TabsContent value="cabecalho" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Textos e Títulos */}
        <Card>
          <CardHeader>
            <CardTitle>Textos e Títulos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Título Principal</Label>
              <Input
                value={formData.titulo_principal}
                onChange={(e) => setFormData({ ...formData, titulo_principal: e.target.value })}
                placeholder="Portal de Transparência"
              />
            </div>

            <div>
              <Label>Subtítulo</Label>
              <Input
                value={formData.subtitulo}
                onChange={(e) => setFormData({ ...formData, subtitulo: e.target.value })}
                placeholder="Secretaria de Saúde de Moiporá - GO"
              />
            </div>

            <div>
              <Label>Descrição</Label>
              <Textarea
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Dados públicos para consulta..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Cores do Tema */}
        <Card>
          <CardHeader>
            <CardTitle>Cores do Tema</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Cor de Fundo do Cabeçalho</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_fundo_topo || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_topo: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_fundo_topo || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_topo: e.target.value })}
                  placeholder="#16a34a"
                />
              </div>
            </div>

            <div>
              <Label>Cor do Texto do Cabeçalho</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_texto_topo || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_topo: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_texto_topo || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_topo: e.target.value })}
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <div>
              <Label>Cor de Fundo da Navbar</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_fundo_navbar || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_navbar: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_fundo_navbar || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_navbar: e.target.value })}
                  placeholder="#16a34a"
                />
              </div>
            </div>

            <div>
              <Label>Cor do Texto da Navbar</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_texto_navbar || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_navbar: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_texto_navbar || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_navbar: e.target.value })}
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <div>
              <Label>Cor de Fundo do Footer</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_fundo_footer || "#065f46"}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_footer: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_fundo_footer || "#065f46"}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_footer: e.target.value })}
                  placeholder="#065f46"
                />
              </div>
            </div>

            <div>
              <Label>Cor do Texto do Footer</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_texto_footer || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_footer: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_texto_footer || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_footer: e.target.value })}
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <div>
              <Label>Cor do Tema Principal (Abas)</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_tema_principal || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_tema_principal: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_tema_principal || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_tema_principal: e.target.value })}
                  placeholder="#16a34a"
                />
              </div>
            </div>

            <div>
              <Label>Cor do Texto dos Botões do Menu (Abas Inativas)</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_texto_abas_inativas || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_abas_inativas: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_texto_abas_inativas || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_abas_inativas: e.target.value })}
                  placeholder="#16a34a"
                />
              </div>
            </div>

            <div>
              <Label>Cor de Fundo dos Botões do Cabeçalho</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_botoes_header || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_botoes_header: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_botoes_header || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, cor_botoes_header: e.target.value })}
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <div>
              <Label>Cor do Texto dos Botões do Cabeçalho</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_texto_botoes_header || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_botoes_header: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_texto_botoes_header || "#16a34a"}
                  onChange={(e) => setFormData({ ...formData, cor_texto_botoes_header: e.target.value })}
                  placeholder="#16a34a"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Logo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Upload do Logo</Label>
              <div className="mt-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label htmlFor="logo-upload">
                  <Button variant="outline" className="w-full" asChild disabled={uploadingLogo}>
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      {uploadingLogo ? "Carregando..." : "Escolher Logo"}
                    </span>
                  </Button>
                </label>
              </div>
              {formData.logo_url && (
                <div className="mt-3 p-4 bg-gray-50 rounded-lg text-center">
                  <img 
                    src={formData.logo_url} 
                    alt="Logo"
                    style={{
                      width: `${formData.logo_largura}px`,
                      height: `${formData.logo_altura}px`,
                      objectFit: "contain"
                    }}
                    className="mx-auto"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Largura (px)</Label>
                <Input
                  type="number"
                  value={formData.logo_largura}
                  onChange={(e) => setFormData({ ...formData, logo_largura: parseInt(e.target.value) || 120 })}
                  min="50"
                  max="300"
                />
              </div>
              <div>
                <Label>Altura (px)</Label>
                <Input
                  type="number"
                  value={formData.logo_altura}
                  onChange={(e) => setFormData({ ...formData, logo_altura: parseInt(e.target.value) || 120 })}
                  min="50"
                  max="300"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Botões */}
        <Card>
          <CardHeader>
            <CardTitle>Botões do Cabeçalho</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Botão 1 - Nome</Label>
              <Input
                value={formData.botao1_nome}
                onChange={(e) => setFormData({ ...formData, botao1_nome: e.target.value })}
                placeholder="Portal da Transparência"
              />
            </div>

            <div>
              <Label>Botão 1 - URL</Label>
              <Input
                value={formData.botao1_url}
                onChange={(e) => setFormData({ ...formData, botao1_url: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div className="border-t pt-4">
              <Label>Botão 2 - Nome</Label>
              <Input
                value={formData.botao2_nome}
                onChange={(e) => setFormData({ ...formData, botao2_nome: e.target.value })}
                placeholder="Site Oficial do Município"
              />
            </div>

            <div>
              <Label>Botão 2 - URL</Label>
              <Input
                value={formData.botao2_url}
                onChange={(e) => setFormData({ ...formData, botao2_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </CardContent>
        </Card>
          </div>
        </TabsContent>

        <TabsContent value="navbar" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Links da Navbar */}
            <Card>
              <CardHeader>
                <CardTitle>Links da Navbar Superior</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Link 1 - Nome</Label>
                  <Input
                    value={formData.topnav_link1_nome || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link1_nome: e.target.value })}
                    placeholder="Mapa do Site"
                  />
                </div>
                <div>
                  <Label>Link 1 - URL</Label>
                  <Input
                    value={formData.topnav_link1_url || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link1_url: e.target.value })}
                    placeholder="#"
                  />
                </div>

                <div className="border-t pt-4">
                  <Label>Link 2 - Nome</Label>
                  <Input
                    value={formData.topnav_link2_nome || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link2_nome: e.target.value })}
                    placeholder="Telefones"
                  />
                </div>
                <div>
                  <Label>Link 2 - URL</Label>
                  <Input
                    value={formData.topnav_link2_url || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link2_url: e.target.value })}
                    placeholder="#"
                  />
                </div>

                <div className="border-t pt-4">
                  <Label>Link 3 - Nome</Label>
                  <Input
                    value={formData.topnav_link3_nome || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link3_nome: e.target.value })}
                    placeholder="Ouvidoria"
                  />
                </div>
                <div>
                  <Label>Link 3 - URL</Label>
                  <Input
                    value={formData.topnav_link3_url || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link3_url: e.target.value })}
                    placeholder="/Ouvidoria"
                  />
                </div>

                <div className="border-t pt-4">
                  <Label>Link 4 - Nome</Label>
                  <Input
                    value={formData.topnav_link4_nome || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link4_nome: e.target.value })}
                    placeholder="Acessibilidade"
                  />
                </div>
                <div>
                  <Label>Link 4 - URL</Label>
                  <Input
                    value={formData.topnav_link4_url || ""}
                    onChange={(e) => setFormData({ ...formData, topnav_link4_url: e.target.value })}
                    placeholder="/Acessibilidade"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Redes Sociais */}
            <Card>
              <CardHeader>
                <CardTitle>Redes Sociais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Facebook</Label>
                  <Input
                    value={formData.redes_facebook || ""}
                    onChange={(e) => setFormData({ ...formData, redes_facebook: e.target.value })}
                    placeholder="https://facebook.com/..."
                  />
                </div>

                <div>
                  <Label>Instagram</Label>
                  <Input
                    value={formData.redes_instagram || ""}
                    onChange={(e) => setFormData({ ...formData, redes_instagram: e.target.value })}
                    placeholder="https://instagram.com/..."
                  />
                </div>

                <div>
                  <Label>YouTube</Label>
                  <Input
                    value={formData.redes_youtube || ""}
                    onChange={(e) => setFormData({ ...formData, redes_youtube: e.target.value })}
                    placeholder="https://youtube.com/..."
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="contatos" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Telefones */}
            <Card>
              <CardHeader>
                <CardTitle>Telefones de Contato</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Telefone Principal</Label>
                  <Input
                    value={formData.contato_telefone_principal || ""}
                    onChange={(e) => setFormData({ ...formData, contato_telefone_principal: e.target.value })}
                    placeholder="(62) 3000-0000"
                  />
                </div>

                <div>
                  <Label>Telefone da Ouvidoria</Label>
                  <Input
                    value={formData.contato_telefone_ouvidoria || ""}
                    onChange={(e) => setFormData({ ...formData, contato_telefone_ouvidoria: e.target.value })}
                    placeholder="136"
                  />
                </div>
              </CardContent>
            </Card>

            {/* E-mails */}
            <Card>
              <CardHeader>
                <CardTitle>E-mails de Contato</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>E-mail Principal</Label>
                  <Input
                    value={formData.contato_email_principal || ""}
                    onChange={(e) => setFormData({ ...formData, contato_email_principal: e.target.value })}
                    placeholder="contato@municipio.go.gov.br"
                  />
                </div>

                <div>
                  <Label>E-mail da Ouvidoria</Label>
                  <Input
                    value={formData.contato_email_ouvidoria || ""}
                    onChange={(e) => setFormData({ ...formData, contato_email_ouvidoria: e.target.value })}
                    placeholder="ouvidoria@municipio.go.gov.br"
                  />
                </div>

                <div>
                  <Label>E-mail de Acessibilidade</Label>
                  <Input
                    value={formData.contato_email_acessibilidade || ""}
                    onChange={(e) => setFormData({ ...formData, contato_email_acessibilidade: e.target.value })}
                    placeholder="acessibilidade@municipio.go.gov.br"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Endereço e Horário */}
            <Card>
              <CardHeader>
                <CardTitle>Endereço</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Endereço Completo</Label>
                  <Input
                    value={formData.contato_endereco || ""}
                    onChange={(e) => setFormData({ ...formData, contato_endereco: e.target.value })}
                    placeholder="Rua Principal, 123 - Centro"
                  />
                </div>

                <div>
                  <Label>Cidade - Estado</Label>
                  <Input
                    value={formData.contato_cidade || ""}
                    onChange={(e) => setFormData({ ...formData, contato_cidade: e.target.value })}
                    placeholder="Moiporá - GO"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Horário */}
            <Card>
              <CardHeader>
                <CardTitle>Horário de Atendimento</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label>Horário</Label>
                  <Textarea
                    value={formData.contato_horario_atendimento || ""}
                    onChange={(e) => setFormData({ ...formData, contato_horario_atendimento: e.target.value })}
                    placeholder="Segunda a Sexta-feira&#10;08:00 às 17:00"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="footer" className="mt-6">
          <div className="space-y-6">
            {/* Logo e Copyright */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Logo do Footer</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Upload do Logo (opcional)</Label>
                    <p className="text-xs text-gray-500 mb-2">Se vazio, usa o logo principal</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFooterLogoUpload}
                      className="hidden"
                      id="footer-logo-upload"
                    />
                    <label htmlFor="footer-logo-upload">
                      <Button variant="outline" className="w-full" asChild disabled={uploadingLogo}>
                        <span>
                          <Upload className="w-4 h-4 mr-2" />
                          {uploadingLogo ? "Carregando..." : "Escolher Logo"}
                        </span>
                      </Button>
                    </label>
                  </div>
                  {formData.footer_logo_url && (
                    <div className="p-4 bg-gray-50 rounded-lg text-center">
                      <img 
                        src={formData.footer_logo_url} 
                        alt="Logo Footer"
                        className="h-20 object-contain mx-auto"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Texto de Copyright</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={formData.footer_texto_copyright || ""}
                    onChange={(e) => setFormData({ ...formData, footer_texto_copyright: e.target.value })}
                    placeholder="© 2026 Prefeitura Municipal..."
                    rows={3}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Seções de Links */}
            {[1, 2, 3].map((secao) => (
              <Card key={secao}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Seção {secao}</span>
                    <Button
                      size="sm"
                      onClick={() => addFooterLink(secao)}
                      variant="outline"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Link
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Título da Seção</Label>
                    <Input
                      value={formData[`footer_secao${secao}_titulo`] || ""}
                      onChange={(e) => setFormData({ ...formData, [`footer_secao${secao}_titulo`]: e.target.value })}
                      placeholder={secao === 1 ? "SERVIÇOS" : secao === 2 ? "TRANSPARÊNCIA" : "INSTITUCIONAL"}
                    />
                  </div>

                  <div className="space-y-3">
                    {(formData[`footer_secao${secao}_links`] || []).map((link, index) => (
                      <div key={index} className="flex gap-2 items-end border-b pb-3">
                        <div className="flex-1 space-y-2">
                          <Input
                            placeholder="Nome do link"
                            value={link.nome}
                            onChange={(e) => updateFooterLink(secao, index, "nome", e.target.value)}
                          />
                          <Input
                            placeholder="URL"
                            value={link.url}
                            onChange={(e) => updateFooterLink(secao, index, "url", e.target.value)}
                          />
                        </div>
                        <Button
                          size="icon"
                          variant="destructive"
                          onClick={() => removeFooterLink(secao, index)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Links Inferiores e Desenvolvedor */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Links da Barra Inferior</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Política de Privacidade (LGPD)</Label>
                    <Input
                      value={formData.footer_link_politica_privacidade || ""}
                      onChange={(e) => setFormData({ ...formData, footer_link_politica_privacidade: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <Label>Mapa do Site</Label>
                    <Input
                      value={formData.footer_link_mapa_site || ""}
                      onChange={(e) => setFormData({ ...formData, footer_link_mapa_site: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Desenvolvedor do Site</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Nome do Desenvolvedor</Label>
                    <Input
                      value={formData.footer_desenvolvedor_nome || ""}
                      onChange={(e) => setFormData({ ...formData, footer_desenvolvedor_nome: e.target.value })}
                      placeholder="Nome da empresa ou desenvolvedor"
                    />
                  </div>

                  <div>
                    <Label>Link do Site do Desenvolvedor</Label>
                    <Input
                      value={formData.footer_desenvolvedor_url || ""}
                      onChange={(e) => setFormData({ ...formData, footer_desenvolvedor_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => window.open("/Transparencia", "_blank")}>
          <Eye className="w-4 h-4 mr-2" />
          Pré-visualizar
        </Button>
        <Button onClick={handleSave} disabled={saveMutation.isPending}>
          <Save className="w-4 h-4 mr-2" />
          {saveMutation.isPending ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </div>
    </div>
  );
}