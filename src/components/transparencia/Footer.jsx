import React from "react";
import { Facebook, Instagram, Youtube } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer({ config = {} }) {
  const secao1Links = config.footer_secao1_links || [];
  const secao2Links = config.footer_secao2_links || [];
  const secao3Links = config.footer_secao3_links || [];
  const corFundo = config.cor_fundo_footer || "#065f46";
  const corTexto = config.cor_texto_footer || "#ffffff";

  return (
    <footer 
      className="mt-16"
      style={{ 
        background: corFundo,
        color: corTexto
      }}
    >
      {/* Seções de Links */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo */}
          <div className="space-y-4">
            {config.footer_logo_url ? (
              <img 
                src={config.footer_logo_url} 
                alt="Logo"
                loading="lazy"
                className="h-24 object-contain"
              />
            ) : (
              config.logo_url && (
                <img 
                  src={config.logo_url} 
                  alt="Logo"
                  loading="lazy"
                  className="h-24 object-contain"
                />
              )
            )}
            <div className="flex gap-3 mt-4">
              {config.redes_facebook && (
                <a 
                  href={config.redes_facebook} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {config.redes_instagram && (
                <a 
                  href={config.redes_instagram} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {config.redes_youtube && (
                <a 
                  href={config.redes_youtube} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Youtube className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          {/* Seção 1 - Serviços */}
          <div>
            <h3 className="font-bold text-lg mb-4">{config.footer_secao1_titulo || "SERVIÇOS"}</h3>
            <ul className="space-y-2">
              {secao1Links.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.url} 
                    className="text-sm hover:underline opacity-90 hover:opacity-100"
                  >
                    {link.nome}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Seção 2 - Transparência */}
          <div>
            <h3 className="font-bold text-lg mb-4">{config.footer_secao2_titulo || "TRANSPARÊNCIA"}</h3>
            <ul className="space-y-2">
              {secao2Links.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.url} 
                    className="text-sm hover:underline opacity-90 hover:opacity-100"
                  >
                    {link.nome}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Seção 3 - Institucional */}
          <div>
            <h3 className="font-bold text-lg mb-4">{config.footer_secao3_titulo || "INSTITUCIONAL"}</h3>
            <ul className="space-y-2">
              {secao3Links.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.url} 
                    className="text-sm hover:underline opacity-90 hover:opacity-100"
                  >
                    {link.nome}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Barra Inferior */}
      <div 
        className="py-4"
        style={{
          backgroundColor: `color-mix(in srgb, ${corFundo} 80%, black)`,
          color: corTexto
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
            <p className="opacity-90">
              {config.footer_texto_copyright || "© 2026 Prefeitura Municipal - Todos os direitos reservados."}
            </p>
            <div className="flex gap-6">
              {config.footer_link_politica_privacidade && (
                <a 
                  href={config.footer_link_politica_privacidade} 
                  className="hover:underline opacity-90 hover:opacity-100"
                >
                  Política de Privacidade (LGPD)
                </a>
              )}
              {config.footer_link_mapa_site && (
                <a 
                  href={config.footer_link_mapa_site} 
                  className="hover:underline opacity-90 hover:opacity-100"
                >
                  Mapa do Site
                </a>
              )}
              {config.footer_desenvolvedor_nome && config.footer_desenvolvedor_url && (
                <a 
                  href={config.footer_desenvolvedor_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline opacity-90 hover:opacity-100"
                >
                  {config.footer_desenvolvedor_nome}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}