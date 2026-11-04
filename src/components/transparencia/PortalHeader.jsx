import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Menu, X, ExternalLink, Facebook, Instagram, Youtube, Info, MessageSquare, Eye, Landmark, LayoutDashboard } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Breadcrumb from "./Breadcrumb";
import PortalNav from "./PortalNav";

const topLink = "inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors";

export default function PortalHeader({ config = {}, activeTab, onNavigate, onSearch, breadcrumb }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logado, setLogado] = useState(false);
  useEffect(() => { base44.auth.isAuthenticated().then(setLogado).catch(() => {}); }, []);

  return (
    <header className="relative z-40 print:static">
      {/* Barra institucional */}
      <div className="bg-institucional-dark text-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2">
          <span className="flex items-center gap-3">
            <span className="text-white font-medium">Prefeitura Municipal de Moiporá <span className="text-white/60 font-normal">· Goiás</span></span>
            {logado && <a href="/Admin" className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-gray-900 font-bold px-2.5 py-0.5 hover:bg-amber-300"><LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />Voltar ao painel</a>}
          </span>
          <nav aria-label="Links institucionais" className="hidden md:flex items-center gap-5">
            <Link to="/Ouvidoria" className={topLink}><Info className="w-3.5 h-3.5" aria-hidden="true" />Acesso à Informação</Link>
            <Link to={config.topnav_link3_url || "/Ouvidoria"} className={topLink}><MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />Ouvidoria</Link>
            <Link to={config.topnav_link4_url || "/Acessibilidade"} className={topLink}><Eye className="w-3.5 h-3.5" aria-hidden="true" />Acessibilidade</Link>
            {config.botao1_url && <a href={config.botao1_url} target="_blank" rel="noopener noreferrer" className={topLink}>{config.botao1_nome}<ExternalLink className="w-3 h-3" aria-hidden="true" /></a>}
            {config.botao2_url && <a href={config.botao2_url} target="_blank" rel="noopener noreferrer" className={topLink}><Landmark className="w-3.5 h-3.5" aria-hidden="true" />{config.botao2_nome}</a>}
            <span className="flex items-center gap-3 pl-4 border-l border-white/15">
              {config.redes_facebook && <a href={config.redes_facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={topLink}><Facebook className="w-3.5 h-3.5" /></a>}
              {config.redes_instagram && <a href={config.redes_instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={topLink}><Instagram className="w-3.5 h-3.5" /></a>}
              {config.redes_youtube && <a href={config.redes_youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={topLink}><Youtube className="w-3.5 h-3.5" /></a>}
            </span>
          </nav>
        </div>
      </div>

      {/* Cabeçalho principal */}
      <div className="bg-institucional">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4 py-4">
          <Link to="/" className="flex items-center gap-3 min-w-0" aria-label="Página inicial do Portal da Saúde">
            <span className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center flex-shrink-0 shadow-lg">
              {config.logo_url
                ? <img src={config.logo_url} alt="Brasão da Prefeitura de Moiporá" className="w-11 h-11 object-contain" />
                : <span className="text-institucional font-bold">SMS</span>}
            </span>
            <span className="min-w-0">
              <span className="block text-lg md:text-xl font-bold text-white truncate">Secretaria Municipal de Saúde</span>
              <span className="block text-xs md:text-sm text-teal-200 truncate">Portal de Transparência e Serviços · Moiporá</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 print:hidden">
            {onSearch && (
              <button onClick={onSearch} className="hidden md:flex items-center gap-2 h-11 px-4 bg-white/10 hover:bg-white/15 rounded-full border border-white/20 text-sm text-white/80 w-72 transition-colors focus-visible:ring-2 focus-visible:ring-white">
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Buscar no portal...</span>
                <kbd className="ml-auto px-1.5 py-0.5 text-[10px] bg-white/10 rounded border border-white/20">Ctrl K</kbd>
              </button>
            )}
            {onSearch && (
              <button onClick={onSearch} aria-label="Buscar no portal" className="md:hidden w-11 h-11 flex items-center justify-center rounded-full bg-white/10 text-white">
                <Search className="w-5 h-5" />
              </button>
            )}
            <Link
              to="/?tab=transparencia"
              onClick={(e) => {
                if (!onNavigate) return;
                e.preventDefault();
                onNavigate("transparencia");
              }}
              className="hidden sm:inline-flex h-11 px-5 items-center rounded-full bg-amber-400 text-gray-900 text-sm font-semibold hover:bg-amber-300 shadow-lg transition-colors"
            >
              Transparência
            </Link>
            <button onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileOpen}
              className="lg:hidden w-11 h-11 flex items-center justify-center rounded-full bg-white/10 text-white">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <nav aria-label="Menu principal" className="hidden lg:block print:hidden">
          <div className="max-w-7xl mx-auto px-4 pb-3">
            <div className="flex items-center gap-1 p-1.5 rounded-full bg-white/10 border border-white/10 w-fit">
              <PortalNav activeTab={activeTab} onNavigate={onNavigate} />
            </div>
          </div>
        </nav>

        {mobileOpen && (
          <nav aria-label="Menu principal" className="lg:hidden bg-white border-t border-gray-100 shadow-xl">
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
              <PortalNav activeTab={activeTab} onNavigate={onNavigate} onItem={() => setMobileOpen(false)} vertical />
            </div>
          </nav>
        )}
      </div>

      {breadcrumb && breadcrumb.length > 1 && (
        <div className="bg-white border-b border-gray-200 print:hidden">
          <div className="max-w-7xl mx-auto px-4 py-2.5"><Breadcrumb items={breadcrumb} /></div>
        </div>
      )}
    </header>
  );
}