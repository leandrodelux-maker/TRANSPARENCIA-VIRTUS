import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Building2, Users, Car, Calendar, Pill, ExternalLink, Search } from "lucide-react";
import UnidadesPublicas from "../components/transparencia/UnidadesPublicas";
import FuncionariosPublicos from "../components/transparencia/FuncionariosPublicos";
import FrotaPublica from "../components/transparencia/FrotaPublica";
import EscalasPublicas from "../components/transparencia/EscalasPublicas";
import MedicamentosPublicos from "../components/transparencia/MedicamentosPublicos";
import TopNavbar from "../components/transparencia/TopNavbar";
import Footer from "../components/transparencia/Footer";
import Acessibilidade from "../components/transparencia/Acessibilidade";
import PesquisaGlobal from "../components/transparencia/PesquisaGlobal";

export default function Transparencia() {
  const [activeTab, setActiveTab] = useState("unidades");
  const [modalPesquisaAberto, setModalPesquisaAberto] = useState(false);

  const { data: configuracoes = [] } = useQuery({
    queryKey: ["configuracao-transparencia"],
    queryFn: () => base44.entities.ConfiguracaoTransparencia.list()
  });

  // Atalho de teclado Ctrl+K para abrir pesquisa
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setModalPesquisaAberto(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
    botao1_nome: "Portal da Transparência",
    botao1_url: "",
    botao2_nome: "Site Oficial do Município",
    botao2_url: ""
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex flex-col">
      <Acessibilidade />
      <TopNavbar config={config} />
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
                <h1 className="text-4xl font-bold mb-2">{config.titulo_principal}</h1>
                <p className="text-lg opacity-90">
                  {config.subtitulo}
                </p>
                <p className="text-sm mt-2 opacity-80">
                  {config.descricao}
                </p>
              </div>
            </div>

            {/* Busca e Botões */}
            <div className="flex flex-col gap-3 flex-shrink-0">
              {/* Campo de Pesquisa */}
              <div 
                className="relative group cursor-pointer"
                onClick={() => setModalPesquisaAberto(true)}
              >
                <div className="flex items-center gap-2 px-4 py-2.5 bg-white/95 backdrop-blur-sm rounded-lg border-2 border-white/50 shadow-lg hover:shadow-xl transition-all duration-200 min-w-[300px]">
                  <Search className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-500 text-sm">Pesquisar no portal...</span>
                  <kbd className="ml-auto px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded border border-gray-300">
                    Ctrl K
                  </kbd>
                </div>
              </div>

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

      <div className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger
              value="unidades"
              className="flex items-center gap-2"
              style={{
                color: activeTab === "unidades" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Building2 className="text-teal-800 lucide lucide-building2 w-4 h-4" />
              <span className="text-emerald-900 hidden sm:inline">Unidades</span>
            </TabsTrigger>
            <TabsTrigger
              value="funcionarios"
              className="flex items-center gap-2"
              style={{
                color: activeTab === "funcionarios" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Users className="text-emerald-900 lucide lucide-users w-4 h-4" />
              <span className="text-emerald-900 hidden sm:inline">Funcionários</span>
            </TabsTrigger>
            <TabsTrigger
              value="frota"
              className="flex items-center gap-2"
              style={{
                color: activeTab === "frota" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Car className="text-emerald-900 lucide lucide-car w-4 h-4" />
              <span className="bg-transparent text-green-900 hidden sm:inline">Frota</span>
            </TabsTrigger>
            <TabsTrigger
              value="escalas"
              className="flex items-center gap-2"
              style={{
                color: activeTab === "escalas" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Calendar className="text-green-900 lucide lucide-calendar w-4 h-4" />
              <span className="bg-emerald-900 hidden sm:inline">Escalas</span>
            </TabsTrigger>
            <TabsTrigger
              value="medicamentos"
              className="flex items-center gap-2"
              style={{
                color: activeTab === "medicamentos" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Pill className="text-green-900 lucide lucide-pill w-4 h-4" />
              <span className="text-green-900 hidden sm:inline">Medicamentos</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unidades">
            <UnidadesPublicas />
          </TabsContent>

          <TabsContent value="funcionarios">
            <FuncionariosPublicos />
          </TabsContent>

          <TabsContent value="frota">
            <FrotaPublica />
          </TabsContent>

          <TabsContent value="escalas">
            <EscalasPublicas />
          </TabsContent>

          <TabsContent value="medicamentos">
            <MedicamentosPublicos />
          </TabsContent>
        </Tabs>
      </div>

      <Footer config={config} />
      <PesquisaGlobal 
        isOpen={modalPesquisaAberto} 
        onClose={() => setModalPesquisaAberto(false)} 
      />
    </div>
  );
}