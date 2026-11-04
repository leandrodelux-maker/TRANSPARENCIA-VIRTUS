import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Accessibility, ALargeSmall, BadgeCheck, Contrast, Ear, Eye, Hand, Keyboard, Mail, MessageSquare, Phone, ScanLine, Smartphone, Volume2,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import PortalHeader from "../components/transparencia/PortalHeader";
import Footer from "../components/transparencia/Footer";
import AcessibilidadeWidget from "../components/transparencia/Acessibilidade";
import Cabecalho from "../components/transparencia/fms/Cabecalho";

const COR = "#0b4f5f";
const abrirPainel = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "a", altKey: true, bubbles: true }));

const RECURSOS = [
  [ALargeSmall, "Texto maior", "Quatro tamanhos de letra, sem quebrar a página."],
  [Contrast, "Alto contraste", "Fundo escuro com texto claro e links em amarelo."],
  [ScanLine, "Guia de leitura", "Uma faixa acompanha a linha que você está lendo."],
  [Volume2, "Ouvir a página", "Leitura em voz alta do conteúdo ou do trecho selecionado."],
  [Eye, "Fonte legível", "Letras e palavras mais espaçadas, indicadas para dislexia."],
  [Hand, "Pausar animações", "Para quem sente desconforto com movimento na tela."],
];
const ATALHOS = [["Alt + A", "Abrir os recursos de acessibilidade"], ["Alt + 1", "Aumentar o texto"], ["Alt + 2", "Alto contraste"], ["Alt + 3", "Tons de cinza"], ["Ctrl + K", "Buscar no portal"], ["Tab / Shift + Tab", "Avançar / voltar entre os itens"], ["Enter", "Abrir link ou botão"], ["Esc", "Fechar painéis e menus"]];
const NORMAS = ["WCAG 2.1, nível AA (W3C)", "eMAG 3.1 · Modelo de Acessibilidade em Governo Eletrônico", "Lei Brasileira de Inclusão · Lei 13.146/2015", "Decreto 5.296/2004", "Lei de Acesso à Informação · Lei 12.527/2011, art. 8º, §3º, VIII"];
const FERRAMENTAS = [
  [Ear, "Leitores de tela gratuitos", "NVDA (Windows), VoiceOver (iPhone e Mac), TalkBack (Android) e Orca (Linux)."],
  [Hand, "Libras", "O VLibras, do Governo Federal, traduz o conteúdo do site para Libras: vlibras.gov.br."],
  [Smartphone, "No celular", "Use o zoom com dois dedos e o modo de leitura do navegador. O portal se ajusta a qualquer tela."],
];

export default function Acessibilidade() {
  const navigate = useNavigate();
  const { data: configuracoes = [] } = useQuery({ queryKey: ["configuracao-transparencia"], queryFn: () => base44.entities.ConfiguracaoTransparencia.list() });
  const config = (Array.isArray(configuracoes) ? configuracoes : configuracoes.items || [])[0] || {};
  const irPara = (tab, extra = {}) => navigate(tab === "dashboard" ? "/" : `/?${new URLSearchParams({ tab, ...extra })}`);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <a href="#conteudo-principal" className="skip-link">Pular para o conteúdo</a>
      <AcessibilidadeWidget />
      <PortalHeader config={config} onNavigate={irPara} />
      <main id="conteudo-principal" className="flex-1" tabIndex={-1}>
        <Cabecalho cor={COR} Icone={Accessibility} onNavigate={irPara}
          trilha={[{ label: "Início", onClick: () => irPara("dashboard") }, { label: "Acessibilidade" }]}
          eyebrow={<><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Acesso para todas as pessoas</>}
          titulo="Acessibilidade"
          desc="O portal da Saúde de Moiporá foi feito para ser usado por todas as pessoas, com ou sem deficiência, em qualquer aparelho."
          lei="eMAG · WCAG 2.1 AA · Lei 13.146/2015"
          lado={
            <button type="button" onClick={abrirPainel} className="w-full text-left rounded-2xl p-5 bg-amber-400 text-gray-900 hover:bg-amber-300 transition shadow-lg">
              <Accessibility className="w-8 h-8" aria-hidden="true" />
              <span className="block text-lg font-bold mt-2">Ajustar o portal agora</span>
              <span className="block text-sm">Abre o painel com texto maior, contraste, leitura em voz alta e mais. Atalho: Alt + A.</span>
            </button>
          } />

        <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-10">
          <section>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-institucional">Recursos do portal</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1 mb-4">O que você pode ajustar</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {RECURSOS.map(([I, t, d]) => (
                <button key={t} type="button" onClick={abrirPainel} className="group text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition">
                  <span className="w-11 h-11 rounded-xl bg-institucional-soft text-institucional flex items-center justify-center group-hover:bg-institucional group-hover:text-white transition"><I className="w-5 h-5" aria-hidden="true" /></span>
                  <span className="block font-semibold text-gray-900 mt-3">{t}</span>
                  <span className="block text-sm text-gray-500 mt-0.5">{d}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="grid lg:grid-cols-[1.2fr_1fr] gap-4 items-start">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
              <p className="font-semibold text-gray-900 flex items-center gap-2 mb-4"><Keyboard className="w-5 h-5 text-institucional" />Navegar só com o teclado</p>
              <dl className="divide-y divide-gray-100">
                {ATALHOS.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                    <dt><kbd className="text-xs font-bold bg-gray-100 border border-gray-200 rounded-md px-2 py-1 whitespace-nowrap">{k}</kbd></dt>
                    <dd className="text-sm text-gray-700 text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl p-6 text-white" style={{ background: `linear-gradient(135deg, ${COR}, #0E8A6A)` }}>
                <p className="font-semibold flex items-center gap-2"><BadgeCheck className="w-5 h-5 text-amber-300" />Normas que seguimos</p>
                <ul className="mt-3 space-y-2 text-sm text-white/90">{NORMAS.map((n) => <li key={n} className="flex gap-2"><span className="text-amber-300">✓</span>{n}</li>)}</ul>
              </div>
              {FERRAMENTAS.map(([I, t, d]) => (
                <div key={t} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
                  <I className="w-5 h-5 text-institucional shrink-0 mt-0.5" aria-hidden="true" />
                  <div><p className="font-semibold text-gray-900 text-sm">{t}</p><p className="text-sm text-gray-500">{d}</p></div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border-2 border-dashed border-gray-200 p-6 grid md:grid-cols-[1fr_auto] gap-4 items-center">
            <div>
              <p className="text-lg font-bold text-gray-900">Encontrou alguma barreira?</p>
              <p className="text-sm text-gray-600 mt-1">Conte para a gente o que dificultou o seu acesso. Corrigimos e respondemos pela Ouvidoria.</p>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-700">
                {config.contato_email_acessibilidade && <a href={`mailto:${config.contato_email_acessibilidade}`} className="inline-flex items-center gap-1.5 hover:underline"><Mail className="w-4 h-4 text-institucional" />{config.contato_email_acessibilidade}</a>}
                {config.contato_telefone_principal && <span className="inline-flex items-center gap-1.5"><Phone className="w-4 h-4 text-institucional" />{config.contato_telefone_principal}</span>}
              </div>
            </div>
            <a href="/Ouvidoria" className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-institucional text-white font-semibold hover:opacity-90"><MessageSquare className="w-4 h-4" />Falar com a Ouvidoria</a>
          </section>
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
