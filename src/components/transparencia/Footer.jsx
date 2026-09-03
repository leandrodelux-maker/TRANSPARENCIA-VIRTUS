import React from "react";
import { Facebook, Instagram, Youtube, MapPin, Phone, Mail, Lock } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer({ config = {} }) {
  const secao1Links = config.footer_secao1_links || [];
  const secao2Links = config.footer_secao2_links || [];
  const secao3Links = config.footer_secao3_links || [];
  const corFundo = config.cor_fundo_footer || "#065f46";
  const corTexto = config.cor_texto_footer || "#ffffff";

  return (
    <footer className="mt-auto" style={{ background: corFundo, color: corTexto }}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            {(config.footer_logo_url || config.logo_url) && (
              <img src={config.footer_logo_url || config.logo_url} alt="Logo" className="h-20 object-contain" />
            )}
            <p className="text-sm opacity-80 leading-relaxed">
              {config.descricao || "Dados públicos para consulta do MP/TCM e cidadãos"}
            </p>
            <div className="flex gap-3">
              {config.redes_facebook && (
                <a href={config.redes_facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {config.redes_instagram && (
                <a href={config.redes_instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {config.redes_youtube && (
                <a href={config.redes_youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Section 1 */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide mb-4 opacity-90">{config.footer_secao1_titulo || "Serviços"}</h3>
            <ul className="space-y-2.5">
              {secao1Links.map((link, i) => (
                <li key={i}><a href={link.url} className="text-sm opacity-80 hover:opacity-100 hover:underline transition-colors">{link.nome}</a></li>
              ))}
            </ul>
          </div>

          {/* Section 2 */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide mb-4 opacity-90">{config.footer_secao2_titulo || "Transparência"}</h3>
            <ul className="space-y-2.5">
              {secao2Links.map((link, i) => (
                <li key={i}><a href={link.url} className="text-sm opacity-80 hover:opacity-100 hover:underline transition-colors">{link.nome}</a></li>
              ))}
            </ul>
          </div>

          {/* Section 3 + Contact */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wide mb-4 opacity-90">{config.footer_secao3_titulo || "Institucional"}</h3>
            <ul className="space-y-2.5">
              {secao3Links.map((link, i) => (
                <li key={i}><a href={link.url} className="text-sm opacity-80 hover:opacity-100 hover:underline transition-colors">{link.nome}</a></li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-sm opacity-80">
              {config.contato_telefone_principal && (
                <p className="flex items-center gap-2"><Phone className="w-4 h-4 flex-shrink-0" />{config.contato_telefone_principal}</p>
              )}
              {config.contato_email_principal && (
                <p className="flex items-center gap-2"><Mail className="w-4 h-4 flex-shrink-0" />{config.contato_email_principal}</p>
              )}
              {config.contato_endereco && (
                <p className="flex items-start gap-2"><MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />{config.contato_endereco}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="py-4 border-t border-white/10" style={{ backgroundColor: `color-mix(in srgb, ${corFundo} 80%, black)` }}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-sm opacity-90">
            <p>{config.footer_texto_copyright || "© 2026 Prefeitura Municipal - Todos os direitos reservados."}</p>
            <div className="flex gap-6 flex-wrap justify-center">
              {config.footer_link_politica_privacidade && (
                <a href={config.footer_link_politica_privacidade} className="hover:underline">Política de Privacidade (LGPD)</a>
              )}
              {config.footer_link_mapa_site && (
                <a href={config.footer_link_mapa_site} className="hover:underline">Mapa do Site</a>
              )}
              {config.footer_desenvolvedor_nome && config.footer_desenvolvedor_url && (
                <a href={config.footer_desenvolvedor_url} target="_blank" rel="noopener noreferrer" className="hover:underline">{config.footer_desenvolvedor_nome}</a>
              )}
              <Link to="/login" className="hover:underline inline-flex items-center gap-1 opacity-70 hover:opacity-100 transition-opacity">
                <Lock className="w-3 h-3" /> Acesso Restrito
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}