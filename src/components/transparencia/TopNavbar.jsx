import React from "react";
import { Facebook, Instagram, Youtube, MapIcon, Phone, MessageSquare, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function TopNavbar({ config = {} }) {
  const getIconForLink = (linkName) => {
    if (!linkName) return null;
    const name = linkName.toLowerCase();
    if (name.includes('mapa')) return <MapIcon className="w-4 h-4" />;
    if (name.includes('telefone')) return <Phone className="w-4 h-4" />;
    if (name.includes('ouvidoria')) return <MessageSquare className="w-4 h-4" />;
    if (name.includes('acessibilidade')) return <Eye className="w-4 h-4" />;
    return null;
  };

  return (
    <div 
      className="text-white py-2 text-sm border-b border-white/20"
      style={{ 
        backgroundColor: config.cor_fundo_navbar || config.cor_fundo_topo || "#16a34a",
        color: config.cor_texto_navbar || config.cor_texto_topo || "#ffffff"
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between">
          {/* Links de Navegação */}
          <div className="flex items-center gap-6">
            {config.topnav_link1_nome && (
              <a 
                href={config.topnav_link1_url} 
                className="hover:underline flex items-center gap-1.5 font-semibold"
              >
                {getIconForLink(config.topnav_link1_nome)}
                {config.topnav_link1_nome}
              </a>
            )}
            {config.topnav_link2_nome && (
              <a 
                href={config.topnav_link2_url} 
                className="hover:underline flex items-center gap-1.5 font-semibold"
              >
                {getIconForLink(config.topnav_link2_nome)}
                {config.topnav_link2_nome}
              </a>
            )}
            {config.topnav_link3_nome && (
              <Link 
                to={config.topnav_link3_url || createPageUrl("Ouvidoria")} 
                className="hover:underline flex items-center gap-1.5 font-semibold"
              >
                {getIconForLink(config.topnav_link3_nome)}
                {config.topnav_link3_nome}
              </Link>
            )}
            {config.topnav_link4_nome && (
              <Link 
                to={config.topnav_link4_url || createPageUrl("Acessibilidade")} 
                className="hover:underline flex items-center gap-1.5 font-semibold"
              >
                {getIconForLink(config.topnav_link4_nome)}
                {config.topnav_link4_nome}
              </Link>
            )}
          </div>

          {/* Redes Sociais */}
          <div className="flex items-center gap-4">
            <span className="text-xs opacity-80">SIGA EM:</span>
            {config.redes_facebook && (
              <a 
                href={config.redes_facebook} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:opacity-80"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {config.redes_instagram && (
              <a 
                href={config.redes_instagram} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:opacity-80"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {config.redes_youtube && (
              <a 
                href={config.redes_youtube} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:opacity-80"
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}