import React from "react";
import { Facebook, Instagram, Youtube, MapPin, Phone, Mail, Lock, Clock, ChevronRight, Headphones } from "lucide-react";
import { Link } from "react-router-dom";
import { TEMAS } from "@/lib/transparenciaCatalogo";

// Endereço de um item do catálogo da transparência (mesma regra do menu de temas).
const urlItem = (i) => (i.tipo === "rota" ? i.to : i.tipo === "modulo" ? `/?tab=${i.tab}` : `/?tab=transparencia&item=${i.slug}`);
const RESUMO = {
  "receitas-e-despesas": ["receitas", "despesas"],
  "licitacoes-e-contratos": null,
  servidores: ["servidores", "folha", "diarias", "escalas-plantoes", "ponto-eletronico"],
  saude: ["plano-municipal-saude", "programacao-anual-saude", "relatorio-gestao-saude", "estoque-farmacias", "medicamentos-sus", "regulacao-municipal"],
  "conselho-saude": ["conselho", "atas-conselho", "resolucoes-conselho", "pareceres-conselho", "relatorios-conselho"],
  documentos: null,
};

function ColunaTema({ tema }) {
  const slugs = RESUMO[tema.id];
  const itens = [...(slugs ? slugs.map((s) => tema.items.find((i) => i.slug === s)).filter(Boolean) : tema.items)];
  return (
    <div>
      <h3 className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wider mb-4 text-amber-300">
        <tema.icon className="w-4 h-4" aria-hidden="true" />{tema.menu}
      </h3>
      <ul className="space-y-2.5">
        {itens.map((i) => (
          <li key={i.slug}>
            <Link to={urlItem(i)} className="group inline-flex items-start gap-1.5 text-sm text-white/75 hover:text-white transition-colors">
              <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-teal-300 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />{i.curto || i.label}
            </Link>
          </li>
        ))}
        <li>
          <Link to={`/?tab=transparencia&tema=${tema.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200">Ver tudo<ChevronRight className="w-3 h-3" aria-hidden="true" /></Link>
        </li>
      </ul>
    </div>
  );
}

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
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-10">
          <div className="space-y-4">
            {(config.footer_logo_url || config.logo_url) && (
              <span className="inline-flex p-3 bg-white rounded-2xl shadow-lg">
                <img src={config.footer_logo_url || config.logo_url} alt="Logo da Prefeitura" className="h-14 object-contain" />
              </span>
            )}
            <p className="font-bold text-lg">Secretaria Municipal de Saúde</p>
            <p className="text-sm text-white/70 leading-relaxed">{config.descricao || "Dados públicos para consulta do MP/TCM e cidadãos"}</p>
            <div className="space-y-2.5 text-sm text-white/75">
              {config.contato_email_principal && <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-teal-300 flex-shrink-0" />{config.contato_email_principal}</p>}
              {config.contato_endereco && <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-teal-300 flex-shrink-0 mt-0.5" />{config.contato_endereco}{config.contato_cidade ? ` · ${config.contato_cidade}` : ""}</p>}
            </div>
            <div className="flex gap-2">
              {config.redes_facebook && <a href={config.redes_facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={social}><Facebook className="w-4 h-4" /></a>}
              {config.redes_instagram && <a href={config.redes_instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={social}><Instagram className="w-4 h-4" /></a>}
              {config.redes_youtube && <a href={config.redes_youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={social}><Youtube className="w-4 h-4" /></a>}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link to="/?tab=transparencia" className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-gray-900 text-xs font-bold px-3.5 py-2 hover:bg-amber-300">Portal da Transparência<ChevronRight className="w-3.5 h-3.5" aria-hidden="true" /></Link>
              <Link to="/Ouvidoria" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold px-3.5 py-2 hover:bg-white/20">Ouvidoria e e-SIC</Link>
            </div>
          </div>

          <nav aria-label="Mapa da transparência" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-10">
            {TEMAS.map((t) => <ColunaTema key={t.id} tema={t} />)}
            {(config.footer_secao1_links?.length > 0 || config.footer_secao3_links?.length > 0) && (
              <div className="space-y-8">
                {config.footer_secao1_links?.length > 0 && <Coluna titulo={config.footer_secao1_titulo || "Serviços"} links={config.footer_secao1_links} />}
                {config.footer_secao3_links?.length > 0 && <Coluna titulo={config.footer_secao3_titulo || "Institucional"} links={config.footer_secao3_links} />}
              </div>
            )}
          </nav>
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