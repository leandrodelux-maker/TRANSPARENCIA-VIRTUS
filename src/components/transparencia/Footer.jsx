import React from "react";
import { Facebook, Instagram, Youtube, MapPin, Phone, Mail, Lock, Clock, ChevronRight, Headphones } from "lucide-react";
import { Link } from "react-router-dom";

const social = "w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-amber-400 hover:text-gray-900 transition-colors";

function Coluna({ titulo, links }) {
  return (
    <div>
      <h3 className="font-semibold text-sm uppercase tracking-wider mb-4 text-amber-300">{titulo}</h3>
      <ul className="space-y-2.5">
        {links.map((link, i) => (
          <li key={i}>
            <a href={link.url} className="group inline-flex items-center gap-1.5 text-sm text-white/75 hover:text-white transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-teal-300 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />{link.nome}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer({ config = {} }) {
  return (
    <footer className="mt-auto text-white">
      {/* Faixa de contato */}
      <div className="bg-portal-hero">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Phone, label: "Telefone", valor: config.contato_telefone_principal },
            { icon: Headphones, label: "Ouvidoria do SUS", valor: config.contato_telefone_ouvidoria || "136" },
            { icon: Clock, label: "Atendimento", valor: config.contato_horario_atendimento },
          ].filter((c) => c.valor).map((c) => (
            <div key={c.label} className="flex items-center gap-3 p-4 rounded-2xl bg-white/10 border border-white/10">
              <span className="w-11 h-11 rounded-xl bg-amber-400 text-gray-900 flex items-center justify-center flex-shrink-0"><c.icon className="w-5 h-5" aria-hidden="true" /></span>
              <span><span className="block text-xs text-teal-100">{c.label}</span><span className="block font-semibold">{c.valor}</span></span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-institucional">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            {(config.footer_logo_url || config.logo_url) && (
              <span className="inline-flex p-3 bg-white rounded-2xl shadow-lg">
                <img src={config.footer_logo_url || config.logo_url} alt="Logo da Prefeitura" className="h-14 object-contain" />
              </span>
            )}
            <p className="font-bold text-lg">Secretaria Municipal de Saúde</p>
            <p className="text-sm text-white/70 leading-relaxed">{config.descricao || "Dados públicos para consulta do MP/TCM e cidadãos"}</p>
            <div className="flex gap-2">
              {config.redes_facebook && <a href={config.redes_facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={social}><Facebook className="w-4 h-4" /></a>}
              {config.redes_instagram && <a href={config.redes_instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={social}><Instagram className="w-4 h-4" /></a>}
              {config.redes_youtube && <a href={config.redes_youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={social}><Youtube className="w-4 h-4" /></a>}
            </div>
          </div>

          <Coluna titulo={config.footer_secao1_titulo || "Serviços"} links={config.footer_secao1_links || []} />
          <Coluna titulo={config.footer_secao2_titulo || "Transparência"} links={config.footer_secao2_links || []} />

          <div>
            <Coluna titulo={config.footer_secao3_titulo || "Institucional"} links={config.footer_secao3_links || []} />
            <div className="mt-5 space-y-2.5 text-sm text-white/75">
              {config.contato_email_principal && <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-teal-300 flex-shrink-0" />{config.contato_email_principal}</p>}
              {config.contato_endereco && <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-teal-300 flex-shrink-0 mt-0.5" />{config.contato_endereco}{config.contato_cidade ? ` · ${config.contato_cidade}` : ""}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-institucional-dark py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-white/70">
          <p>{config.footer_texto_copyright || "© 2026 Prefeitura Municipal - Todos os direitos reservados."}</p>
          <div className="flex gap-5 flex-wrap justify-center">
            {config.footer_link_politica_privacidade && <a href={config.footer_link_politica_privacidade} className="hover:text-white">Política de Privacidade (LGPD)</a>}
            {config.footer_link_mapa_site && <a href={config.footer_link_mapa_site} className="hover:text-white">Mapa do Site</a>}
            {config.footer_desenvolvedor_nome && config.footer_desenvolvedor_url && (
              <a href={config.footer_desenvolvedor_url} target="_blank" rel="noopener noreferrer" className="hover:text-white">{config.footer_desenvolvedor_nome}</a>
            )}
            <Link to="/login" className="inline-flex items-center gap-1 hover:text-white"><Lock className="w-3 h-3" /> Acesso Restrito</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}