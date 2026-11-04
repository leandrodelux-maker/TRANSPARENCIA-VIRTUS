import React, { useCallback, useEffect, useState } from "react";
import {
  Accessibility, ALargeSmall, Contrast, Droplet, Link2, MousePointer2, Pause, RotateCcw, Rows3, ScanLine, Type, Volume2, VolumeX, X,
} from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

// Recursos de acessibilidade do portal (WCAG 2.1 / eMAG): tamanho do texto, contraste, tons de cinza,
// links destacados, fonte legível, espaçamento, cursor grande, sem animações, guia de leitura e leitura
// em voz alta. As escolhas ficam no navegador da pessoa. Atalhos: Alt+A abre, Alt+1/2/3 texto/contraste/cinza.

const PADRAO = { fonte: 100, contraste: false, cinza: false, links: false, legivel: false, espaco: false, cursor: false, semAnimacao: false, guia: false };
const ler = () => { try { return { ...PADRAO, ...JSON.parse(localStorage.getItem("acessibilidade-v2") || "{}") }; } catch { return PADRAO; } };
const gravar = (c) => { try { localStorage.setItem("acessibilidade-v2", JSON.stringify(c)); } catch { /* sem armazenamento */ } };
const CLASSES = { contraste: "a11y-contraste", cinza: "a11y-cinza", links: "a11y-links", legivel: "a11y-legivel", espaco: "a11y-espaco", cursor: "a11y-cursor", semAnimacao: "a11y-sem-animacao" };

function aplicar(c) {
  const root = document.documentElement;
  root.style.fontSize = c.fonte === 100 ? "" : `${c.fonte}%`;
  Object.entries(CLASSES).forEach(([k, cls]) => root.classList.toggle(cls, !!c[k]));
}

const RECURSOS = [
  ["contraste", "Alto contraste", "Fundo escuro e texto claro", Contrast],
  ["cinza", "Tons de cinza", "Remove as cores da página", Droplet],
  ["links", "Destacar links", "Sublinha tudo o que é clicável", Link2],
  ["legivel", "Fonte legível", "Letras mais espaçadas, boa para dislexia", Type],
  ["espaco", "Mais espaço entre linhas", "Facilita acompanhar o texto", Rows3],
  ["cursor", "Cursor grande", "Ponteiro do mouse maior", MousePointer2],
  ["semAnimacao", "Pausar animações", "Desliga movimentos e transições", Pause],
  ["guia", "Guia de leitura", "Uma faixa acompanha a linha que você lê", ScanLine],
];

export default function Acessibilidade() {
  const [aberto, setAberto] = useState(false);
  const [c, setC] = useState(PADRAO);
  const [falando, setFalando] = useState(false);
  const [guiaY, setGuiaY] = useState(null);

  const mudar = useCallback((patch) => setC((atual) => { const n = { ...atual, ...patch }; gravar(n); aplicar(n); return n; }), []);
  useEffect(() => { const s = ler(); setC(s); aplicar(s); }, []);

  useEffect(() => {
    const atalho = (e) => {
      if (!e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "a") { e.preventDefault(); setAberto(true); }
      if (k === "1") { e.preventDefault(); setC((a) => { const n = { ...a, fonte: a.fonte >= 150 ? 100 : a.fonte + 15 }; gravar(n); aplicar(n); return n; }); }
      if (k === "2") { e.preventDefault(); setC((a) => { const n = { ...a, contraste: !a.contraste }; gravar(n); aplicar(n); return n; }); }
      if (k === "3") { e.preventDefault(); setC((a) => { const n = { ...a, cinza: !a.cinza }; gravar(n); aplicar(n); return n; }); }
    };
    document.addEventListener("keydown", atalho);
    return () => document.removeEventListener("keydown", atalho);
  }, []);

  useEffect(() => {
    if (!c.guia) { setGuiaY(null); return undefined; }
    const mover = (e) => setGuiaY(e.clientY);
    window.addEventListener("mousemove", mover);
    return () => window.removeEventListener("mousemove", mover);
  }, [c.guia]);

  const vozDisponivel = typeof window !== "undefined" && "speechSynthesis" in window;
  const ouvir = () => {
    if (!vozDisponivel) return;
    if (falando) { window.speechSynthesis.cancel(); setFalando(false); return; }
    const alvo = document.getElementById("conteudo-principal") || document.body;
    const selecionado = String(window.getSelection?.() || "").trim();
    const u = new SpeechSynthesisUtterance((selecionado || alvo.innerText || "").slice(0, 6000));
    u.lang = "pt-BR"; u.rate = 1;
    u.onend = () => setFalando(false);
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); setFalando(true);
  };
  const ativos = Object.keys(CLASSES).filter((k) => c[k]).length + (c.guia ? 1 : 0) + (c.fonte !== 100 ? 1 : 0);

  return (
    <>
      <style>{`
        html.a11y-contraste body, html.a11y-contraste body * { background-color: #000 !important; color: #fff !important; border-color: #fff !important; background-image: none !important; }
        html.a11y-contraste a, html.a11y-contraste button { color: #ffeb3b !important; }
        html.a11y-contraste img, html.a11y-contraste svg { filter: none; }
        html.a11y-cinza body { filter: grayscale(100%); }
        html.a11y-links a, html.a11y-links button[role="link"] { text-decoration: underline !important; text-underline-offset: 3px; outline: 2px dashed currentColor; outline-offset: 2px; }
        html.a11y-legivel body, html.a11y-legivel body * { font-family: Verdana, Tahoma, sans-serif !important; letter-spacing: .04em !important; word-spacing: .12em !important; }
        html.a11y-espaco body p, html.a11y-espaco body li, html.a11y-espaco body span, html.a11y-espaco body td { line-height: 1.9 !important; }
        html.a11y-cursor, html.a11y-cursor * { cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l16 9-7 2-3 7z' fill='%23111' stroke='%23fff' stroke-width='1.5'/%3E%3C/svg%3E") 4 2, auto !important; }
        html.a11y-sem-animacao *, html.a11y-sem-animacao *::before, html.a11y-sem-animacao *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
      `}</style>

      {guiaY != null && (
        <div aria-hidden="true" className="fixed inset-x-0 z-[60] pointer-events-none" style={{ top: guiaY - 24, height: 48, boxShadow: "0 0 0 9999px rgba(0,0,0,.45)", borderTop: "3px solid #fbbf24", borderBottom: "3px solid #fbbf24" }} />
      )}

      <button type="button" onClick={() => setAberto(true)} title="Acessibilidade (Alt+A)" aria-label="Abrir recursos de acessibilidade"
        className="fixed right-0 top-1/2 -translate-y-1/2 z-50 flex items-center gap-2 bg-institucional text-white rounded-l-2xl shadow-xl pl-3 pr-2.5 py-3 hover:pr-4 transition-all print:hidden focus-visible:ring-4 focus-visible:ring-amber-300">
        <Accessibility className="w-6 h-6" aria-hidden="true" />
        {ativos > 0 && <span className="min-w-5 h-5 px-1 rounded-full bg-amber-400 text-gray-900 text-[11px] font-bold inline-flex items-center justify-center">{ativos}</span>}
      </button>

      <Sheet open={aberto} onOpenChange={setAberto}>
        <SheetContent side="right" className="w-full sm:max-w-md p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden">
          <div className="relative bg-portal-hero text-white p-6 overflow-hidden">
            <Accessibility className="absolute -right-6 -bottom-8 w-40 h-40 opacity-10" aria-hidden="true" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">eMAG · WCAG 2.1</p>
                <SheetTitle className="text-2xl font-bold text-white mt-1">Acessibilidade</SheetTitle>
                <SheetDescription className="text-sm text-white/85 mt-1">Ajuste o portal do seu jeito. Suas escolhas ficam salvas neste aparelho.</SheetDescription>
              </div>
              <button type="button" onClick={() => setAberto(false)} className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="w-4 h-4" /><span className="sr-only">Fechar</span></button>
            </div>
          </div>

          <div className="p-5 space-y-5">
            <section className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="flex items-center gap-2 font-semibold text-gray-900"><ALargeSmall className="w-5 h-5 text-institucional" />Tamanho do texto</p>
              <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Tamanho do texto">
                {[100, 115, 130, 150].map((v, i) => (
                  <button key={v} type="button" onClick={() => mudar({ fonte: v })} aria-pressed={c.fonte === v}
                    className={`h-12 rounded-xl border-2 font-bold transition ${c.fonte === v ? "border-institucional bg-institucional text-white" : "border-gray-100 text-gray-700 hover:border-gray-300"}`}
                    style={{ fontSize: 13 + i * 3 }}>A{i ? "+".repeat(i) : ""}</button>
                ))}
              </div>
            </section>

            <section className="grid grid-cols-2 gap-2" aria-label="Recursos">
              {RECURSOS.map(([k, rotulo, desc, I]) => {
                const on = !!c[k];
                return (
                  <button key={k} type="button" onClick={() => mudar({ [k]: !on })} aria-pressed={on}
                    className={`text-left rounded-2xl border-2 p-3.5 transition ${on ? "border-institucional bg-institucional text-white shadow-md" : "border-gray-100 bg-white hover:border-gray-300"}`}>
                    <I className={`w-5 h-5 ${on ? "text-amber-300" : "text-institucional"}`} aria-hidden="true" />
                    <span className="block font-semibold text-sm mt-2">{rotulo}</span>
                    <span className={`block text-xs mt-0.5 leading-snug ${on ? "text-white/80" : "text-gray-500"}`}>{desc}</span>
                  </button>
                );
              })}
            </section>

            {vozDisponivel && (
              <button type="button" onClick={ouvir} className={`w-full flex items-center gap-3 rounded-2xl p-4 text-left transition ${falando ? "bg-amber-400 text-gray-900" : "bg-white border border-gray-100 hover:shadow-md"}`}>
                <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${falando ? "bg-gray-900 text-amber-300" : "bg-institucional text-white"}`}>{falando ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}</span>
                <span className="flex-1"><span className="block font-semibold">{falando ? "Parar leitura" : "Ouvir esta página"}</span><span className="block text-xs opacity-75">Lê em voz alta o conteúdo, ou só o trecho que você selecionar.</span></span>
              </button>
            )}

            <section className="bg-white rounded-2xl border border-gray-100 p-4 text-sm">
              <p className="font-semibold text-gray-900 mb-2">Atalhos de teclado</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-gray-600">
                {[["Alt + A", "abrir este painel"], ["Alt + 1", "aumentar o texto"], ["Alt + 2", "alto contraste"], ["Alt + 3", "tons de cinza"], ["Ctrl + K", "buscar no portal"], ["Tab", "navegar pelos itens"]].map(([k, v]) => (
                  <React.Fragment key={k}><dt><kbd className="text-xs font-semibold bg-gray-100 border rounded px-1.5 py-0.5">{k}</kbd></dt><dd>{v}</dd></React.Fragment>
                ))}
              </dl>
            </section>

            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => { gravar(PADRAO); aplicar(PADRAO); setC(PADRAO); }} className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold hover:bg-gray-50"><RotateCcw className="w-4 h-4" />Restaurar padrão</button>
              <a href="/Acessibilidade" className="text-sm font-semibold text-institucional hover:underline">Sobre a acessibilidade</a>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
