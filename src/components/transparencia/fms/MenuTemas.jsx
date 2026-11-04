import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, LayoutGrid, X } from "lucide-react";
import { TEMAS, findItem } from "@/lib/transparenciaCatalogo";
import { abrirItem } from "./comum";

// Menu de temas do modelo legis-luxe: painel grande ao passar o mouse (desktop) e sanfona (celular).
function PainelTema({ tema, itemAtivo, onEscolher, onVerTema }) {
  return (
    <div className="grid lg:grid-cols-[260px_1fr] bg-white border border-gray-100 rounded-b-2xl shadow-2xl overflow-hidden">
      <div className="p-6 text-white relative overflow-hidden" style={{ background: `linear-gradient(150deg, ${tema.color}, ${tema.color}dd)` }}>
        <tema.icon className="absolute -right-6 -bottom-6 h-32 w-32 opacity-15" aria-hidden="true" />
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">{tema.short}</p>
        <h3 className="text-xl font-bold leading-tight mt-1">{tema.label}</h3>
        <p className="text-sm text-white/85 mt-2 leading-relaxed">{tema.desc}</p>
        <button type="button" onClick={onVerTema}
          className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold bg-white/15 hover:bg-white/25 px-3.5 py-2 rounded-lg transition">
          Ver tudo ({tema.items.length}) <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <ul className="p-3 grid sm:grid-cols-2 xl:grid-cols-3 gap-x-2 content-start">
        {tema.items.map((item) => (
          <li key={item.slug}>
            <button type="button" onClick={() => onEscolher(item)}
              className={`group w-full text-left flex gap-2.5 rounded-xl px-3 py-2.5 transition ${itemAtivo === item.slug ? "bg-gray-100" : "hover:bg-gray-50"}`}>
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: tema.color }} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-gray-900 leading-snug group-hover:underline underline-offset-2">{item.label}</span>
                <span className="block text-xs text-gray-500 leading-snug mt-0.5 line-clamp-2">{item.desc}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MenuTemas({ onNavigate, itemAtivo, temaAtivo }) {
  const [aberto, setAberto] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [mobileTema, setMobileTema] = useState(null);
  const timer = useRef();
  const temaAtual = temaAtivo || findItem(itemAtivo)?.tema?.id;

  useEffect(() => { setAberto(null); setMobile(false); }, [itemAtivo, temaAtivo]);
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setAberto(null);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);

  const entrar = (id) => { window.clearTimeout(timer.current); setAberto(id); };
  const sair = () => { timer.current = window.setTimeout(() => setAberto(null), 160); };
  const escolher = (item) => { setAberto(null); setMobile(false); abrirItem(onNavigate, item); window.scrollTo({ top: 0 }); };
  const verTema = (tema) => { setAberto(null); setMobile(false); onNavigate("transparencia", { tema: tema.id }); };
  const temaAberto = TEMAS.find((t) => t.id === aberto);
  const inicioAtivo = !itemAtivo && !temaAtivo;

  return (
    <nav aria-label="Temas da transparência" className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-30 print:hidden">
      <div className="hidden lg:block relative" onMouseLeave={sair}>
        <div className="max-w-7xl mx-auto px-4">
          <ul className="flex items-stretch gap-1">
            <li>
              <button type="button" onClick={() => onNavigate("transparencia")}
                className={`flex items-center gap-2 h-full px-3 py-3 text-sm font-bold border-b-[3px] transition ${inicioAtivo ? "border-institucional text-institucional" : "border-transparent text-gray-800 hover:text-institucional"}`}>
                <LayoutGrid className="h-4 w-4" aria-hidden="true" /> Portal
              </button>
            </li>
            {TEMAS.map((tema) => {
              const ativo = aberto === tema.id || temaAtual === tema.id;
              return (
                <li key={tema.id} onMouseEnter={() => entrar(tema.id)}>
                  <button type="button" aria-expanded={aberto === tema.id}
                    onClick={() => setAberto(aberto === tema.id ? null : tema.id)} onFocus={() => entrar(tema.id)}
                    className="group flex items-center gap-1.5 xl:gap-2 h-full px-1.5 xl:px-3 py-3 text-[13px] xl:text-sm font-semibold border-b-[3px] transition text-gray-800"
                    style={{ borderColor: ativo ? tema.color : "transparent", color: ativo ? tema.color : undefined }}>
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 transition group-hover:scale-105" style={{ backgroundColor: tema.color }}>
                      <tema.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="whitespace-nowrap">{tema.menu}</span>
                    <ChevronDown className={`hidden xl:block h-3.5 w-3.5 opacity-60 transition-transform ${aberto === tema.id ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <AnimatePresence>
          {temaAberto && (
            <motion.div key={temaAberto.id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}
              className="absolute left-0 right-0 top-full" onMouseEnter={() => entrar(temaAberto.id)}>
              <div className="max-w-7xl mx-auto px-4">
                <PainelTema tema={temaAberto} itemAtivo={itemAtivo} onEscolher={escolher} onVerTema={() => verTema(temaAberto)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="lg:hidden px-4 py-2.5">
        <button type="button" onClick={() => setMobile(!mobile)} aria-expanded={mobile}
          className="w-full flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-gray-900">
          <span className="flex items-center gap-2"><LayoutGrid className="h-4 w-4" aria-hidden="true" /> Temas da Transparência</span>
          {mobile ? <X className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
        </button>
        <AnimatePresence>
          {mobile && (
            <motion.ul initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="mt-2 bg-white border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
              <li>
                <button type="button" onClick={() => { setMobile(false); onNavigate("transparencia"); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-900">
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-institucional text-white"><LayoutGrid className="h-4 w-4" aria-hidden="true" /></span>
                  Início do Portal
                </button>
              </li>
              {TEMAS.map((tema) => (
                <li key={tema.id}>
                  <button type="button" onClick={() => setMobileTema(mobileTema === tema.id ? null : tema.id)} aria-expanded={mobileTema === tema.id}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-900">
                    <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: tema.color }}>
                      <tema.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="flex-1 text-left">{tema.label}</span>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${mobileTema === tema.id ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {mobileTema === tema.id && (
                    <ul className="pb-2">
                      {tema.items.map((item) => (
                        <li key={item.slug}>
                          <button type="button" onClick={() => escolher(item)} className="w-full text-left block pl-[60px] pr-4 py-2.5 text-sm text-gray-800 hover:bg-gray-50">{item.label}</button>
                        </li>
                      ))}
                      <li>
                        <button type="button" onClick={() => verTema(tema)} className="w-full text-left block pl-[60px] pr-4 py-2.5 text-sm font-semibold" style={{ color: tema.color }}>Ver tudo →</button>
                      </li>
                    </ul>
                  )}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
