import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, Upload, Eye } from "lucide-react";
import { toast } from "sonner";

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
    botao2_url: ""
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Configuração do Portal da Transparência</h2>
        <p className="text-sm text-gray-600 mt-1">
          Personalize textos, cores, logo e botões do portal público
        </p>
      </div>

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

        {/* Cores */}
        <Card>
          <CardHeader>
            <CardTitle>Cores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Cor de Fundo do Topo</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_fundo_topo}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_topo: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_fundo_topo}
                  onChange={(e) => setFormData({ ...formData, cor_fundo_topo: e.target.value })}
                  placeholder="#16a34a"
                />
              </div>
            </div>

            <div>
              <Label>Cor do Texto do Topo</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={formData.cor_texto_topo}
                  onChange={(e) => setFormData({ ...formData, cor_texto_topo: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.cor_texto_topo}
                  onChange={(e) => setFormData({ ...formData, cor_texto_topo: e.target.value })}
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <div className="pt-4">
              <Label>Pré-visualização</Label>
              <div 
                className="mt-2 p-6 rounded-lg text-center"
                style={{ 
                  backgroundColor: formData.cor_fundo_topo,
                  color: formData.cor_texto_topo 
                }}
              >
                <h3 className="text-2xl font-bold">{formData.titulo_principal}</h3>
                <p className="text-sm mt-1">{formData.subtitulo}</p>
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