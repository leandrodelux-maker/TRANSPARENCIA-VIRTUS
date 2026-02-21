import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Keyboard, FileText, Phone, Mail } from "lucide-react";
import TopNavbar from "../components/transparencia/TopNavbar";
import Footer from "../components/transparencia/Footer";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Acessibilidade() {
  const { data: configuracoes = [] } = useQuery({
    queryKey: ["configuracao-transparencia"],
    queryFn: () => base44.entities.ConfiguracaoTransparencia.list(),
  });

  const config = configuracoes[0] || {
    titulo_principal: "Portal de Transparência",
    subtitulo: "Secretaria de Saúde de Moiporá - GO",
    cor_fundo_topo: "#16a34a",
    cor_texto_topo: "#ffffff",
    logo_url: "",
    topnav_link1_nome: "Mapa do Site",
    topnav_link2_nome: "Telefones",
    topnav_link3_nome: "Acessibilidade",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex flex-col">
      <TopNavbar config={config} />
      
      <div 
        className="text-white py-8 shadow-lg"
        style={{ 
          backgroundColor: config.cor_fundo_topo,
          color: config.cor_texto_topo 
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Acessibilidade</h1>
              <p className="text-lg opacity-90">
                {config.subtitulo}
              </p>
            </div>
            <Link to={createPageUrl("Transparencia")}>
              <button className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                Voltar ao Portal
              </button>
            </Link>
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
                <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                  <Mail className="w-5 h-5 text-green-700 mt-1" />
                  <div>
                    <p className="font-semibold">E-mail</p>
                    <p className="text-sm">acessibilidade@moipora.go.gov.br</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                  <Phone className="w-5 h-5 text-green-700 mt-1" />
                  <div>
                    <p className="font-semibold">Telefone</p>
                    <p className="text-sm">(64) 3000-0000</p>
                  </div>
                </div>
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