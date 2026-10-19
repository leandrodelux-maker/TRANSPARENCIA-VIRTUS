import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Menu, X, ExternalLink, Facebook, Instagram, Youtube, Info, MessageSquare, Eye, Landmark } from "lucide-react";
import Breadcrumb from "./Breadcrumb";
import PortalNav from "./PortalNav";

const topLink = "inline-flex items-center gap-1.5 opacity-90 hover:opacity-100 hover:underline";

export default function PortalHeader({ config = {}, activeTab, onNavigate, onSearch, breadcrumb }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 print:static">
      {/* Barra institucional */}
      <div className="bg-institucional text-institucional-foreground text-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-1.5">
          <span className="font-medium">Prefeitura Municipal de Moiporá <span className="opacity-70 font-normal">· Goiás</span></span>
          <nav aria-label="Links institucionais" className="hidden md:flex items-center gap-5">
            <Link to="/Ouvidoria" className={topLink}><Info className="w-3.5 h-3.5" aria-hidden="true" />Acesso à Informação</Link>
            <Link to={config.topnav_link3_url || "/Ouvidoria"} className={topLink}><MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />Ouvidoria</Link>
            <Link to={config.topnav_link4_url || "/Acessibilidade"} className={topLink}><Eye className="w-3.5 h-3.5" aria-hidden="true" />Acessibilidade</Link>
            {config.botao1_url && <a href={config.botao1_url} target="_blank" rel="noopener noreferrer" className={topLink}>{config.botao1_nome}<ExternalLink className="w-3 h-3" aria-hidden="true" /></a>}
            {config.botao2_url && <a href={config.botao2_url} target="_blank" rel="noopener noreferrer" className={topLink}><Landmark className="w-3.5 h-3.5" aria-hidden="true" />{config.botao2_nome}</a>}
            {config.redes_facebook && <a href={config.redes_facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="opacity-90 hover:opacity-100"><Facebook className="w-3.5 h-3.5" /></a>}
            {config.redes_instagram && <a href={config.redes_instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="opacity-90 hover:opacity-100"><Instagram className="w-3.5 h-3.5" /></a>}
            {config.redes_youtube && <a href={config.redes_youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="opacity-90 hover:opacity-100"><Youtube className="w-3.5 h-3.5" /></a>}
          </nav>
        </div>
      </div>

      {/* Cabeçalho principal */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4 py-3">
          <Link to="/" className="flex items-center gap-3 min-w-0" aria-label="Página inicial do Portal da Saúde">
            {config.logo_url ? (
              <img src={config.logo_url} alt="Brasão da Prefeitura de Moiporá" className="w-12 h-12 object-contain flex-shrink-0" />
            ) : (
              <span className="w-12 h-12 rounded-lg bg-institucional text-institucional-foreground font-semibold flex items-center justify-center flex-shrink-0">SMS</span>
            )}
            <span className="min-w-0">
              <span className="block text-base md:text-lg font-semibold text-gray-900 truncate">Secretaria Municipal de Saúde</span>
              <span className="block text-xs md:text-sm text-gray-500 truncate">Portal de Transparência e Serviços</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 print:hidden">
            {onSearch && (
              <button onClick={onSearch} className="hidden md:flex items-center gap-2 h-11 px-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 text-sm text-gray-500 w-72 focus-visible:ring-2 focus-visible:ring-institucional">
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Buscar no portal</span>
                <kbd className="ml-auto px-1.5 py-0.5 text-xs bg-white rounded border border-gray-200">Ctrl K</kbd>
              </button>
            )}
            {onSearch && (
              <button onClick={onSearch} aria-label="Buscar no portal" className="md:hidden w-11 h-11 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600">
                <Search className="w-5 h-5" />
              </button>
            )}
            <Link
              to="/"
              onClick={() => {
                onNavigate?.("dashboard");
                setTimeout(() => document.getElementById("transparencia")?.scrollIntoView({ behavior: "smooth" }), 300);
              }}
              className="hidden sm:inline-flex h-11 px-4 items-center rounded-lg bg-institucional text-institucional-foreground text-sm font-medium hover:opacity-90"
            >
              Transparência
            </Link>
            <button onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileOpen}
              className="lg:hidden w-11 h-11 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <nav aria-label="Menu principal" className="hidden lg:block border-t border-gray-100 print:hidden">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 py-1.5">
            <PortalNav activeTab={activeTab} onNavigate={onNavigate} />
          </div>
        </nav>

        {mobileOpen && (
          <nav aria-label="Menu principal" className="lg:hidden border-t border-gray-100 bg-white">
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
              <PortalNav activeTab={activeTab} onNavigate={onNavigate} onItem={() => setMobileOpen(false)} vertical />
            </div>
          </nav>
        )}
      </div>

      {breadcrumb && breadcrumb.length > 1 && (
        <div className="bg-gray-50 border-b border-gray-200 print:hidden">
          <div className="max-w-7xl mx-auto px-4 py-2.5"><Breadcrumb items={breadcrumb} /></div>
        </div>
      )}
    </header>
  );
}