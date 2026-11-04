import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import PortalHeader from "../components/transparencia/PortalHeader";
import Footer from "../components/transparencia/Footer";
import Acessibilidade from "../components/transparencia/Acessibilidade";
import PesquisaGlobal from "../components/transparencia/PesquisaGlobal";
import DashboardTransparencia from "../components/transparencia/DashboardTransparencia";
import UnidadesModernas from "../components/transparencia/UnidadesModernas";
import ProfissionaisPublicos from "../components/transparencia/ProfissionaisPublicos";
import FrotaModerna from "../components/transparencia/FrotaModerna";
import EscalasDinamicas from "@/components/transparencia/escalas/EscalasDinamicas";
import MedicamentosEmbed from "@/components/transparencia/MedicamentosEmbed";
import DocumentosPublicos from "@/components/transparencia/DocumentosPublicos";
import { CATEGORIAS_DOC } from "@/lib/documentos";
import PortalTransparencia from "@/components/transparencia/fms/PortalTransparencia";

const TAB_LABELS = {
  dashboard: "Início",
  unidades: "Unidades de Saúde",
  funcionarios: "Profissionais da Saúde",
  frota: "Frota",
  escalas: "Escalas e Plantões",
  medicamentos: "Medicamentos",
  transparencia: "Portal da Transparência",
  ...Object.fromEntries(Object.entries(CATEGORIAS_DOC).map(([k, c]) => [k, c.label])),
};

const ABAS_MIGRADAS = { conselho: "conselho", normas: "normas", portarias: "portarias", projetos: "projetos", planos: "plano-municipal-saude" };
// Abas que ocupam a largura toda, com o cabeçalho colorido do Portal da Transparência.
const LARGURA_TOTAL = ["transparencia", "funcionarios", "frota", "unidades", "escalas", "medicamentos"];

export default function Transparencia() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = ABAS_MIGRADAS[searchParams.get("tab")] ? "transparencia" : searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [modalPesquisaAberto, setModalPesquisaAberto] = useState(false);

  // Mantém a aba em sincronia com a URL (botões voltar/avançar do navegador). Abas antigas que viraram
  // páginas do Portal da Transparência são redirecionadas para o item novo.
  React.useEffect(() => {
    const tab = searchParams.get("tab") || "dashboard";
    if (ABAS_MIGRADAS[tab]) { setSearchParams({ tab: "transparencia", item: ABAS_MIGRADAS[tab] }, { replace: true }); return; }
    setActiveTab(tab);
  }, [searchParams, setSearchParams]);

  const { data: configuracoes = [] } = useQuery({
    queryKey: ["configuracao-transparencia"],
    queryFn: () => base44.entities.ConfiguracaoTransparencia.list()
  });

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

  const handleNavigate = (tab, extra = {}) => {
    setActiveTab(tab);
    setSearchParams(tab !== "dashboard" ? { tab, ...extra } : {}, { replace: true });
    window.scrollTo({ top: 0 });
  };

  const itemTp = searchParams.get("item");
  const temaTp = searchParams.get("tema");

  const breadcrumb = activeTab === "dashboard"
    ? [{ label: "Início" }]
    : [
        { label: "Início", href: "/" },
        { label: TAB_LABELS[activeTab] || "Transparência" },
      ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col overflow-x-hidden">
      <a href="#conteudo-principal" className="skip-link">Pular para o conteúdo</a>
      <Acessibilidade />
      <PortalHeader
        config={config}
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onSearch={() => setModalPesquisaAberto(true)}
        breadcrumb={LARGURA_TOTAL.includes(activeTab) ? undefined : breadcrumb}
      />

      <main id="conteudo-principal" className={LARGURA_TOTAL.includes(activeTab) ? "flex-1 w-full" : "flex-1 max-w-7xl w-full mx-auto px-4 py-8"} tabIndex={-1}>
        {activeTab === "transparencia" && <PortalTransparencia config={config} item={itemTp} tema={temaTp} onNavigate={handleNavigate} />}
        {activeTab === "dashboard" && <DashboardTransparencia config={config} onNavigate={handleNavigate} />}
        {activeTab === "unidades" && <UnidadesModernas onNavigate={handleNavigate} />}
        {activeTab === "funcionarios" && <ProfissionaisPublicos onNavigate={handleNavigate} />}
        {activeTab === "frota" && <FrotaModerna onNavigate={handleNavigate} />}
        {activeTab === "escalas" && <EscalasDinamicas onNavigate={handleNavigate} />}
        {activeTab === "medicamentos" && <MedicamentosEmbed onNavigate={handleNavigate} />}
        {CATEGORIAS_DOC[activeTab] && !ABAS_MIGRADAS[activeTab] && <DocumentosPublicos categoria={activeTab} onNavigate={handleNavigate} />}
      </main>

      <div className="print:hidden"><Footer config={config} /></div>
      <PesquisaGlobal
        isOpen={modalPesquisaAberto}
        onClose={() => setModalPesquisaAberto(false)}
        onNavigate={handleNavigate} />
    </div>
  );
}