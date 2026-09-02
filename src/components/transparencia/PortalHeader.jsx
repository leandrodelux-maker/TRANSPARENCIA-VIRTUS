import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Menu, X, ExternalLink, Facebook, Instagram, Youtube, MapPin, Phone, MessageSquare, Eye } from "lucide-react";
import Breadcrumb from "./Breadcrumb";

const NAV_ITEMS = [
  { label: "Início", tab: "dashboard" },
  { label: "Unidades de Saúde", tab: "unidades" },
  { label: "Funcionários", tab: "funcionarios" },
  { label: "Escalas", tab: "escalas" },
  { label: "Frota", tab: "frota" },
  { label: "Medicamentos", tab: "medicamentos" },
  { label: "Ouvidoria", to: "/Ouvidoria" },
];

const getIconForLink = (linkName) => {
  if (!linkName) return null;
  const name = linkName.toLowerCase();
  if (name.includes("mapa")) return <MapPin className="w-3.5 h-3.5" />;
  if (name.includes("telefone")) return <Phone className="w-3.5 h-3.5" />;
  if (name.includes("ouvidoria")) return <MessageSquare className="w-3.5 h-3.5" />;
  if (name.includes("acessibilidade")) return <Eye className="w-3.5 h-3.5" />;
  return null;
};

export default function PortalHeader({ config = {}, activeTab, onNavigate, onSearch, breadcrumb }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const tema = config.cor_tema_principal || "#16a34a";
  const corNavbar = config.cor_fundo_navbar || config.cor_fundo_topo || "#16a34a";
  const corTextoNavbar = config.cor_texto_navbar || config.cor_texto_topo || "#ffffff";

  const isItemActive = (item) => {
    if (item.tab) return item.tab === activeTab;
    if (item.to === "/Ouvidoria") return location.pathname === "/Ouvidoria";
    if (item.to === "/") return location.pathname === "/" && !activeTab;
    return false;
  };

  const handleNavClick = (item) => {
    if (item.tab && onNavigate) {
      onNavigate(item.tab);
    }
    setMobileOpen(false);
  };

  const renderNavItem = (item) => {
    const active = isItemActive(item);
    const cls = `px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      active ? "text-white" : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
    }`;
    const style = active ? { backgroundColor: tema } : undefined;
    const content = (
      <span className="flex items-center gap-1.5">
        {item.label}
        {item.to && item.to !== "/" && <ExternalLink className="w-3 h-3 opacity-60" />}
      </span>
    );

    if (item.tab && onNavigate) {
      return (
        <button key={item.label} className={cls} style={style} onClick={() => handleNavClick(item)}>
          {content}
        </button>
      );
    }
    const to = item.to || `/?tab=${item.tab}`;
    return (
      <Link key={item.label} to={to} className={cls} style={style} onClick={() => handleNavClick(item)}>
        {content}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Skip link target */}
      {/* Top strip */}
      <div className="text-sm border-b border-white/10" style={{ backgroundColor: corNavbar, color: corTextoNavbar }}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="hidden md:flex items-center justify-between py-1.5">
            <div className="flex items-center gap-5">
              {config.topnav_link1_nome && (
                <a href={config.topnav_link1_url} className="hover:underline flex items-center gap-1.5 opacity-90 hover:opacity-100">
                  {getIconForLink(config.topnav_link1_nome)}
                  {config.topnav_link1_nome}
                </a>
              )}
              {config.topnav_link2_nome && (
                <a href={config.topnav_link2_url} className="hover:underline flex items-center gap-1.5 opacity-90 hover:opacity-100">
                  {getIconForLink(config.topnav_link2_nome)}
                  {config.topnav_link2_nome}
                </a>
              )}
              {config.topnav_link3_nome && (
                <Link to={config.topnav_link3_url || "/Ouvidoria"} className="hover:underline flex items-center gap-1.5 opacity-90 hover:opacity-100">
                  {getIconForLink(config.topnav_link3_nome)}
                  {config.topnav_link3_nome}
                </Link>
              )}
              {config.topnav_link4_nome && (
                <Link to={config.topnav_link4_url || "/Acessibilidade"} className="hover:underline flex items-center gap-1.5 opacity-90 hover:opacity-100">
                  {getIconForLink(config.topnav_link4_nome)}
                  {config.topnav_link4_nome}
                </Link>
              )}
            </div>
            <div className="flex items-center gap-3">
              {(config.botao1_url || config.botao2_url) && (
                <div className="flex items-center gap-3 pr-3 mr-1 border-r border-white/20">
                  {config.botao1_url && (
                    <a href={config.botao1_url} target="_blank" rel="noopener noreferrer" className="text-xs opacity-90 hover:opacity-100 flex items-center gap-1">
                      {config.botao1_nome} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {config.botao2_url && (
                    <a href={config.botao2_url} target="_blank" rel="noopener noreferrer" className="text-xs opacity-90 hover:opacity-100 flex items-center gap-1">
                      {config.botao2_nome} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
              <span className="text-xs opacity-80">SIGA EM:</span>
              {config.redes_facebook && <a href={config.redes_facebook} target="_blank" rel="noopener noreferrer" className="hover:opacity-80"><Facebook className="w-4 h-4" /></a>}
              {config.redes_instagram && <a href={config.redes_instagram} target="_blank" rel="noopener noreferrer" className="hover:opacity-80"><Instagram className="w-4 h-4" /></a>}
              {config.redes_youtube && <a href={config.redes_youtube} target="_blank" rel="noopener noreferrer" className="hover:opacity-80"><Youtube className="w-4 h-4" /></a>}
            </div>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <Link to="/" className="flex items-center gap-3 min-w-0">
              {config.logo_url ? (
                <img src={config.logo_url} alt="Logo" style={{ width: 52, height: 52, objectFit: "contain" }} className="flex-shrink-0" />
              ) : (
                <div className="rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: tema, width: 52, height: 52 }}>
                  <span className="text-white font-bold text-base">SM</span>
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide truncate">
                  {config.subtitulo || "Secretaria de Saúde de Moiporá - GO"}
                </p>
                <h1 className="text-base md:text-xl font-bold text-gray-900 truncate">
                  {config.titulo_principal || "Portal de Transparência"}
                </h1>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              {onSearch && (
                <button onClick={onSearch} aria-label="Pesquisar no portal" className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-200 text-sm text-gray-500 transition-colors w-64">
                  <Search className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  <span>Pesquisar no portal...</span>
                  <kbd className="ml-auto px-1.5 py-0.5 text-xs bg-white text-gray-500 rounded border border-gray-200" aria-hidden="true">Ctrl K</kbd>
                </button>
              )}
              {onSearch && (
                <button onClick={onSearch} aria-label="Pesquisar no portal" className="md:hidden p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50">
                  <Search className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
              <button onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileOpen} className="lg:hidden p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50">
                {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {/* Nav bar - desktop */}
        <nav className="hidden lg:block border-t border-gray-100" aria-label="Navegação principal">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center gap-1 py-2 overflow-x-auto">
              {NAV_ITEMS.map((item) => renderNavItem(item))}
            </div>
          </div>
        </nav>

        {/* Nav bar - mobile */}
        {mobileOpen && (
          <nav className="lg:hidden border-t border-gray-100 bg-white" aria-label="Navegação principal">
            <div className="max-w-7xl mx-auto px-4 py-3 space-y-1">
              {NAV_ITEMS.map((item) => renderNavItem(item))}
            </div>
          </nav>
        )}
      </div>

      {/* Breadcrumb */}
      {breadcrumb && breadcrumb.length > 0 && (
        <div className="bg-gray-50 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 py-2.5">
            <Breadcrumb items={breadcrumb} />
          </div>
        </div>
      )}
    </header>
  );
}