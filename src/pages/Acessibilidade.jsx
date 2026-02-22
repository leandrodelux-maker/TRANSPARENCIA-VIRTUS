import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Keyboard, FileText, Phone, Mail, Home, ExternalLink } from "lucide-react";
import TopNavbar from "../components/transparencia/TopNavbar";
import Footer from "../components/transparencia/Footer";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Acessibilidade() {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex flex-col">
      <TopNavbar config={config} />
      
      {/* Header igual ao da página de Ouvidoria */}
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
                  style={{
                    width: `${config.logo_largura}px`,
                    height: `${config.logo_altura}px`,
                    objectFit: "contain"
                  }}
                  className="flex-shrink-0" />
              }
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">Acessibilidade</h1>
                <p className="text-lg opacity-90">
                  {config.subtitulo}
                </p>
                <p className="text-sm mt-2 opacity-80">
                  Compromisso com o acesso universal à informação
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

      <div className="flex-1 max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-8">
          {/* Introdução */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Eye className="w-6 h-6 text-green-700" />
                Compromisso com a Acessibilidade
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-gray-700">
              <p>
                O Portal de Transparência da Secretaria de Saúde de Moiporá está comprometido em proporcionar 
                acesso universal a todos os cidadãos, independentemente de suas limitações físicas ou tecnológicas.
              </p>
              <p>
                Este portal foi desenvolvido seguindo as diretrizes de acessibilidade estabelecidas pelo 
                governo federal e as melhores práticas internacionais (WCAG 2.1).
              </p>
            </CardContent>
          </Card>

          {/* Recursos de Acessibilidade */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Keyboard className="w-6 h-6 text-green-700" />
                Recursos de Navegação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Navegação por Teclado</h3>
                  <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                    <li><strong>TAB:</strong> Avançar para o próximo elemento</li>
                    <li><strong>SHIFT + TAB:</strong> Retornar para o elemento anterior</li>
                    <li><strong>ENTER:</strong> Ativar links e botões</li>
                    <li><strong>ESC:</strong> Fechar diálogos e menus</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">Tamanho de Texto</h3>
                  <p className="text-gray-700 mb-2">
                    Você pode ajustar o tamanho da fonte no seu navegador:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                    <li><strong>CTRL + "+":</strong> Aumentar o tamanho do texto</li>
                    <li><strong>CTRL + "-":</strong> Diminuir o tamanho do texto</li>
                    <li><strong>CTRL + 0:</strong> Retornar ao tamanho padrão</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-2">Leitores de Tela</h3>
                  <p className="text-gray-700">
                    O portal é compatível com os principais leitores de tela do mercado, incluindo NVDA, 
                    JAWS e VoiceOver. Todas as imagens possuem textos alternativos descritivos.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Padrões Adotados */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-green-700" />
                Padrões e Diretrizes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-gray-700">
              <p>
                Este portal segue as seguintes diretrizes e padrões de acessibilidade:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>WCAG 2.1 (Web Content Accessibility Guidelines) - Nível AA</li>
                <li>e-MAG (Modelo de Acessibilidade em Governo Eletrônico)</li>
                <li>Lei Brasileira de Inclusão (LBI) - Lei nº 13.146/2015</li>
                <li>Decreto nº 5.296/2004 sobre acessibilidade</li>
              </ul>
            </CardContent>
          </Card>

          {/* Contato */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Phone className="w-6 h-6 text-green-700" />
                Entre em Contato
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-gray-700">
              <p>
                Se você encontrou alguma barreira de acessibilidade ou tem sugestões para melhorar 
                a experiência de navegação neste portal, entre em contato conosco:
              </p>
              <div className="grid md:grid-cols-2 gap-4 mt-4">
                {config.contato_email_acessibilidade && (
                  <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                    <Mail className="w-5 h-5 text-green-700 mt-1" />
                    <div>
                      <p className="font-semibold">E-mail</p>
                      <p className="text-sm">{config.contato_email_acessibilidade}</p>
                    </div>
                  </div>
                )}
                {config.contato_telefone_principal && (
                  <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                    <Phone className="w-5 h-5 text-green-700 mt-1" />
                    <div>
                      <p className="font-semibold">Telefone</p>
                      <p className="text-sm">{config.contato_telefone_principal}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Tecnologias Assistivas */}
          <Card>
            <CardHeader>
              <CardTitle>Tecnologias Assistivas Recomendadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4 text-gray-700">
                <div>
                  <h4 className="font-semibold mb-2">Leitores de Tela Gratuitos:</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>NVDA (Windows)</li>
                    <li>ORCA (Linux)</li>
                    <li>VoiceOver (Mac/iOS)</li>
                    <li>TalkBack (Android)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Ampliadores de Tela:</h4>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>ZoomText</li>
                    <li>MAGic</li>
                    <li>Lupa do Windows</li>
                    <li>Zoom (iOS/Mac)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer config={config} />
    </div>
  );
}