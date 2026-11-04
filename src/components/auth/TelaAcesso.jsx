import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Building2, CalendarClock, Car, Landmark, Lock, MessageSquare, ShieldCheck, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";

const MODULOS = [
  [Landmark, "Portal da Transparência", "#0E8A6A"], [CalendarClock, "Escalas e plantões", "#0891B2"], [Users, "Profissionais", "#1C93CF"],
  [Car, "Frota e viagens", "#EA580C"], [Building2, "Unidades de saúde", "#6D4BC3"], [MessageSquare, "Ouvidoria", "#D9534F"],
];

// Moldura das telas de acesso (login, recuperar senha, nova senha) no visual do portal: painel institucional
// à esquerda, com o brasão e os módulos do painel, e o formulário à direita.
export default function TelaAcesso({ titulo, subtitulo, icone: Icone = Lock, children }) {
  const { data: config = {} } = useQuery({
    queryKey: ["config-tela-acesso"], retry: false, staleTime: 10 * 60 * 1000,
    queryFn: async () => { const r = await base44.entities.ConfiguracaoTransparencia.list(); return (Array.isArray(r) ? r : r?.items || [])[0] || {}; },
  });

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="hidden lg:flex lg:w-[46%] xl:w-1/2 relative overflow-hidden bg-portal-hero text-white">
        <div className="absolute inset-0 opacity-[0.1] pointer-events-none" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "24px 24px" }} />
        <ShieldCheck className="absolute -right-16 -bottom-16 w-[28rem] h-[28rem] opacity-[0.05]" aria-hidden="true" />
        <div className="relative z-10 flex flex-col justify-between w-full p-12 xl:p-16">
          <a href="/" className="flex items-center gap-3 w-fit group">
            <span className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-lg">
              {config.logo_url ? <img src={config.logo_url} alt="Brasão da Prefeitura de Moiporá" className="w-11 h-11 object-contain" /> : <span className="text-institucional font-bold">SMS</span>}
            </span>
            <span>
              <span className="block text-lg font-bold">Secretaria Municipal de Saúde</span>
              <span className="block text-sm text-teal-200">Portal de Transparência e Serviços · Moiporá</span>
            </span>
          </a>

          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/85 bg-white/10 px-3 py-1.5 rounded-full"><Lock className="w-3.5 h-3.5" />Área restrita da equipe</p>
            <h1 className="text-4xl xl:text-5xl font-bold leading-[1.08] mt-5">Painel <span className="text-amber-300">Administrativo</span> da Saúde</h1>
            <p className="text-white/80 text-lg mt-4 max-w-md">Tudo o que a Secretaria publica para a população, num só lugar.</p>
            <div className="grid grid-cols-2 gap-2.5 mt-8 max-w-lg">
              {MODULOS.map(([I, r, c]) => (
                <span key={r} className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/10 px-3.5 py-3 text-sm font-semibold">
                  <span className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: c }}><I className="w-4 h-4" /></span>{r}
                </span>
              ))}
            </div>
          </div>

          <p className="text-xs text-white/60">Acesso registrado e auditado · LGPD · Lei 13.709/2018</p>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <div className="lg:hidden bg-portal-hero text-white px-5 py-5 flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-white flex items-center justify-center shrink-0">
            {config.logo_url ? <img src={config.logo_url} alt="" className="w-8 h-8 object-contain" /> : <span className="text-institucional font-bold text-sm">SMS</span>}
          </span>
          <span><span className="block font-bold">Secretaria Municipal de Saúde</span><span className="block text-xs text-teal-200">Painel Administrativo · Moiporá</span></span>
        </div>

        <div className="px-6 sm:px-12 pt-6 flex justify-end">
          <a href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-institucional"><ArrowLeft className="w-4 h-4" />Voltar ao portal</a>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 sm:px-12 py-8">
          <div className="w-full max-w-md">
            <span className="w-14 h-14 rounded-2xl bg-institucional text-white flex items-center justify-center shadow-lg shadow-institucional/20"><Icone className="w-6 h-6" /></span>
            <h2 className="text-3xl font-bold text-gray-900 mt-5">{titulo}</h2>
            {subtitulo && <p className="text-gray-500 mt-1.5">{subtitulo}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>

        <footer className="px-6 py-5 text-center text-xs text-gray-400 border-t border-gray-100">
          Secretaria Municipal de Saúde de Moiporá · <a href="/Acessibilidade" className="hover:text-gray-600">Acessibilidade</a> · <a href="/Ouvidoria" className="hover:text-gray-600">Ouvidoria</a>
        </footer>
      </main>
    </div>
  );
}

// Campo com ícone, no padrão das telas de acesso.
export function Campo({ id, rotulo, icone: I, acao, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-gray-700">{rotulo}</label>
        {acao}
      </div>
      <div className="relative">
        {I && <I className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" aria-hidden="true" />}
        {children}
      </div>
    </div>
  );
}

export const entrada = "w-full h-12 pl-11 pr-4 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition";
export const botaoPrincipal = "w-full h-12 rounded-xl bg-institucional text-white font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-institucional/20 hover:opacity-95 disabled:opacity-60 transition";
