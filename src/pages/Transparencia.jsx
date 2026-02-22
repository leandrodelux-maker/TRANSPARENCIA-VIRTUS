import React, { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Users, Car, Calendar, Pill, ExternalLink, Search } from "lucide-react";
import TopNavbar from "../components/transparencia/TopNavbar";
import Footer from "../components/transparencia/Footer";
import Acessibilidade from "../components/transparencia/Acessibilidade";

// Lazy loading dos componentes pesados
const UnidadesPublicas = lazy(() => import("../components/transparencia/UnidadesPublicas"));
const FuncionariosPublicos = lazy(() => import("../components/transparencia/FuncionariosPublicos"));
const FrotaPublica = lazy(() => import("../components/transparencia/FrotaPublica"));
const EscalasPublicas = lazy(() => import("../components/transparencia/EscalasPublicas"));
const MedicamentosPublicos = lazy(() => import("../components/transparencia/MedicamentosPublicos"));
const PesquisaGlobal = lazy(() => import("../components/transparencia/PesquisaGlobal"));

export default function Transparencia() {
  const [activeTab, setActiveTab] = useState("unidades");
  const [modalPesquisaAberto, setModalPesquisaAberto] = useState(false);

  const { data: configuracoes = [] } = useQuery({
    queryKey: ["configuracao-transparencia"],
    queryFn: () => base44.entities.ConfiguracaoTransparencia.list(),
    staleTime: 1000 * 60 * 10, // 10 minutos
    cacheTime: 1000 * 60 * 30, // 30 minutos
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex flex-col overflow-x-hidden">
      <Acessibilidade />
      <TopNavbar config={config} />
      <div
        className="text-white py-4 md:py-8 shadow-lg"
        style={{
          backgroundColor: config.cor_fundo_topo,
          color: config.cor_texto_topo
        }}>

        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-4 md:gap-6">
            {/* Logo e Textos */}
            <div className="flex items-center gap-3 md:gap-6 w-full md:w-auto">
              {config.logo_url &&
              <img
                src={config.logo_url}
                alt="Logo"
                loading="lazy"
                style={{
                  width: `${Math.min(config.logo_largura, 80)}px`,
                  height: `${Math.min(config.logo_altura, 80)}px`,
                  objectFit: "contain"
                }}
                className="flex-shrink-0 md:w-[120px] md:h-[120px]" />

              }
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl md:text-4xl font-bold mb-1 md:mb-2 truncate">{config.titulo_principal}</h1>
                <p className="text-sm md:text-lg opacity-90 truncate">
                  {config.subtitulo}
                </p>
                <p className="text-xs md:text-sm mt-1 md:mt-2 opacity-80 line-clamp-2">
                  {config.descricao}
                </p>
              </div>
            </div>

            {/* Busca e Botões */}
            <div className="flex flex-col gap-2 md:gap-3 w-full md:w-auto md:flex-shrink-0">
              {/* Campo de Pesquisa */}
              <div
                className="relative group cursor-pointer"
                onClick={() => setModalPesquisaAberto(true)}>

                <div className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 bg-white/95 backdrop-blur-sm rounded-lg border-2 border-white/50 shadow-lg hover:shadow-xl transition-all duration-200 w-full md:min-w-[300px]">
                  <Search className="w-4 h-4 md:w-5 md:h-5 text-gray-400 flex-shrink-0" />
                  <span className="text-gray-500 text-xs md:text-sm truncate">Pesquisar no portal...</span>
                  <kbd className="ml-auto px-1.5 md:px-2 py-0.5 md:py-1 text-xs bg-gray-100 text-gray-600 rounded border border-gray-300 flex-shrink-0 hidden sm:block">
                    Ctrl K
                  </kbd>
                </div>
              </div>

              {/* Botões Externos */}
              <div className="flex gap-2 md:gap-3 flex-wrap">
                {config.botao1_url &&
                <Button
                  size="sm"
                  className="hover:opacity-90 text-xs md:text-sm flex-1 md:flex-none"
                  style={{
                    backgroundColor: config.cor_botoes_header || "#ffffff",
                    color: config.cor_texto_botoes_header || "#16a34a",
                    borderColor: config.cor_botoes_header || "#ffffff"
                  }}
                  onClick={() => window.open(config.botao1_url, "_blank")}>
                    <span className="truncate max-w-[120px] md:max-w-none">{config.botao1_nome}</span>
                    <ExternalLink className="w-3 h-3 md:w-4 md:h-4 ml-1 md:ml-2 flex-shrink-0" />
                  </Button>
                }
                {config.botao2_url &&
                <Button
                  size="sm"
                  className="hover:opacity-90 text-xs md:text-sm flex-1 md:flex-none"
                  style={{
                    backgroundColor: config.cor_botoes_header || "#ffffff",
                    color: config.cor_texto_botoes_header || "#16a34a",
                    borderColor: config.cor_botoes_header || "#ffffff"
                  }}
                  onClick={() => window.open(config.botao2_url, "_blank")}>
                    <span className="truncate max-w-[120px] md:max-w-none">{config.botao2_nome}</span>
                    <ExternalLink className="w-3 h-3 md:w-4 md:h-4 ml-1 md:ml-2 flex-shrink-0" />
                  </Button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5 mb-4 md:mb-8 h-auto">
            <TabsTrigger
              value="unidades"
              className="flex flex-col md:flex-row items-center gap-1 md:gap-2 py-2 md:py-1.5 px-2"
              style={{
                color: activeTab === "unidades" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Building2 className="text-teal-800 lucide lucide-building2 w-4 h-4 md:w-4 md:h-4" />
              <span className="text-emerald-900 text-xs md:text-sm">Unidades</span>
            </TabsTrigger>
            <TabsTrigger
              value="funcionarios"
              className="flex flex-col md:flex-row items-center gap-1 md:gap-2 py-2 md:py-1.5 px-2"
              style={{
                color: activeTab === "funcionarios" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Users className="text-emerald-900 lucide lucide-users w-4 h-4 md:w-4 md:h-4" />
              <span className="text-emerald-900 text-xs md:text-sm">Funcionários</span>
            </TabsTrigger>
            <TabsTrigger
              value="frota"
              className="flex flex-col md:flex-row items-center gap-1 md:gap-2 py-2 md:py-1.5 px-2"
              style={{
                color: activeTab === "frota" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Car className="text-emerald-900 lucide lucide-car w-4 h-4 md:w-4 md:h-4" />
              <span className="bg-transparent text-green-900 text-xs md:text-sm">Frota</span>
            </TabsTrigger>
            <TabsTrigger
              value="escalas"
              className="flex flex-col md:flex-row items-center gap-1 md:gap-2 py-2 md:py-1.5 px-2"
              style={{
                color: activeTab === "escalas" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Calendar className="text-green-900 lucide lucide-calendar w-4 h-4 md:w-4 md:h-4" />
              <span className="bg-transparent text-emerald-900 text-xs md:text-sm">Escalas</span>
            </TabsTrigger>
            <TabsTrigger
              value="medicamentos"
              className="flex flex-col md:flex-row items-center gap-1 md:gap-2 py-2 md:py-1.5 px-2"
              style={{
                color: activeTab === "medicamentos" ? "#ffffff" : config.cor_texto_abas_inativas || "#16a34a"
              }}>

              <Pill className="text-green-900 lucide lucide-pill w-4 h-4 md:w-4 md:h-4" />
              <span className="text-green-900 text-xs md:text-sm">Medicamentos</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unidades">
            <Suspense fallback={<div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" /></div>}>
              <UnidadesPublicas />
            </Suspense>
          </TabsContent>

          <TabsContent value="funcionarios">
            <Suspense fallback={<div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" /></div>}>
              <FuncionariosPublicos />
            </Suspense>
          </TabsContent>

          <TabsContent value="frota">
            <Suspense fallback={<div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" /></div>}>
              <FrotaPublica />
            </Suspense>
          </TabsContent>

          <TabsContent value="escalas">
            <Suspense fallback={<div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" /></div>}>
              <EscalasPublicas />
            </Suspense>
          </TabsContent>

          <TabsContent value="medicamentos">
            <Suspense fallback={<div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-32 w-full" /></div>}>
              <MedicamentosPublicos />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>

      <Footer config={config} />
      <Suspense fallback={null}>
        <PesquisaGlobal
          isOpen={modalPesquisaAberto}
          onClose={() => setModalPesquisaAberto(false)} />
      </Suspense>

    </div>);

}