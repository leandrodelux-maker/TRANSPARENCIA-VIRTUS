import React from "react";
import { Facebook, Instagram, Youtube } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function TopNavbar({ config = {} }) {
  return (
    <div 
      className="text-white py-2 text-sm border-b border-white/20"
      style={{ 
        backgroundColor: config.cor_fundo_topo || "#16a34a",
        color: config.cor_texto_topo || "#ffffff"
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between">
          {/* Links de Navegação */}
          <div className="flex items-center gap-6">
            {config.topnav_link1_nome && (
              <a 
                href={config.topnav_link1_url} 
                className="hover:underline"
              >
                {config.topnav_link1_nome}
              </a>
            )}
            {config.topnav_link2_nome && (
              <a 
                href={config.topnav_link2_url} 
                className="hover:underline"
              >
                {config.topnav_link2_nome}
              </a>
            )}
            {config.topnav_link3_nome && (
              <Link 
                to={createPageUrl("Acessibilidade")} 
                className="hover:underline"
              >
                {config.topnav_link3_nome}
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