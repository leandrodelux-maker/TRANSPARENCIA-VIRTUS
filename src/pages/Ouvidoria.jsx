import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  AlertCircle, ArrowRight, Check, CheckCircle2, Clock, Copy, EyeOff, FileQuestion, FileText, Hand, Headphones, Inbox, Loader2,
  Mail, MapPin, MessageSquare, Paperclip, Phone, Search, Send, ShieldCheck, ThumbsUp, X,
} from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PortalHeader from "../components/transparencia/PortalHeader";
import Footer from "../components/transparencia/Footer";
import Acessibilidade from "../components/transparencia/Acessibilidade";
import Cabecalho from "../components/transparencia/fms/Cabecalho";

const COR = "#0b4f5f";
const TIPOS = [
  { id: "informacao", rotulo: "Pedido de informação", desc: "Peça qualquer informação pública (Lei 12.527/2011).", icon: FileQuestion, cor: "#6D4BC3" },
  { id: "reclamacao", rotulo: "Reclamação", desc: "Um serviço não foi prestado como deveria.", icon: AlertCircle, cor: "#D9534F" },
  { id: "solicitacao", rotulo: "Solicitação", desc: "Peça um atendimento ou providência.", icon: Hand, cor: "#1C93CF" },
  { id: "sugestao", rotulo: "Sugestão", desc: "Uma ideia para melhorar a saúde.", icon: MessageSquare, cor: "#0E8A6A" },
  { id: "elogio", rotulo: "Elogio", desc: "Reconheça um bom atendimento.", icon: ThumbsUp, cor: "#B7791F" },
  { id: "denuncia", rotulo: "Denúncia", desc: "Irregularidade ou mau uso de recurso público.", icon: FileText, cor: "#9A5B2E" },
];
const porTipo = Object.fromEntries(TIPOS.map((t) => [t.id, t]));
const ETAPAS = [["pendente", "Recebida", Inbox], ["em_analise", "Em análise", Clock], ["respondida", "Respondida", CheckCircle2]];
const VAZIO = { tipo: "", assunto: "", descricao: "", anonima: false, nome_completo: "", email: "", telefone: "", arquivo_url: "", arquivo_nome: "" };
const campo = "w-full h-12 px-4 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600";

function Linha({ status }) {
  const atual = status === "arquivada" ? 3 : ETAPAS.findIndex(([s]) => s === status);
  return (
    <ol className="grid grid-cols-3 gap-2">
      {ETAPAS.map(([s, r, I], i) => {
        const feito = i <= atual;
        return (
          <li key={s} className="flex flex-col items-center text-center gap-1.5">
            <span className={`w-10 h-10 rounded-full flex items-center justify-center ${feito ? "text-white" : "bg-gray-100 text-gray-400"}`} style={feito ? { backgroundColor: COR } : undefined}><I className="w-5 h-5" /></span>
            <span className={`text-xs font-semibold ${feito ? "text-gray-900" : "text-gray-400"}`}>{r}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Ouvidoria() {
  const navigate = useNavigate();
  const [modo, setModo] = useState("nova");
  const [f, setF] = useState(VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [protocoloGerado, setProtocoloGerado] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [busca, setBusca] = useState("");
  const [encontrada, setEncontrada] = useState(undefined);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const { data: configuracoes = [] } = useQuery({ queryKey: ["configuracao-transparencia"], queryFn: () => base44.entities.ConfiguracaoTransparencia.list() });
  const config = (Array.isArray(configuracoes) ? configuracoes : configuracoes.items || [])[0] || {};
  const irPara = (tab, extra = {}) => navigate(tab === "dashboard" ? "/" : `/?${new URLSearchParams({ tab, ...extra })}`);

  const criar = useMutation({
    mutationFn: async (dados) => {
      const protocolo = `OUV-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
      return base44.entities.Manifestacao.create({ ...dados, protocolo, status: "pendente" });
    },
    onSuccess: (d) => { setProtocoloGerado(d.protocolo); setF(VAZIO); window.scrollTo({ top: 0, behavior: "smooth" }); },
    onError: () => toast.error("Não foi possível enviar agora. Tente novamente em instantes."),
  });
  const consultar = useMutation({
    mutationFn: async (p) => { const r = await base44.entities.Manifestacao.filter({ protocolo: p.trim().toUpperCase() }); return (Array.isArray(r) ? r : r?.items || [])[0] || null; },
    onSuccess: (d) => setEncontrada(d),
  });

  const anexar = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Arquivo muito grande. O limite é 5 MB."); return; }
    setEnviando(true);
    try { const { file_url } = await base44.integrations.Core.UploadFile({ file }); setF((p) => ({ ...p, arquivo_url: file_url, arquivo_nome: file.name })); }
    catch { toast.error("Não foi possível anexar o arquivo."); }
    finally { setEnviando(false); }
  };
  const enviar = (e) => {
    e.preventDefault();
    if (!f.tipo) { toast.error("Escolha o tipo de manifestação."); return; }
    if (!f.anonima && (!f.nome_completo || !f.email)) { toast.error("Informe nome e e-mail, ou marque como anônima."); return; }
    const { arquivo_nome, ...dados } = f;
    criar.mutate(f.anonima ? { ...dados, nome_completo: "Anônimo", email: "", telefone: "" } : dados);
  };
  const copiar = () => navigator.clipboard?.writeText(protocoloGerado).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); });
  const tipo = porTipo[f.tipo];

  const contatos = [
    [Headphones, "Ouvidoria do SUS", config.contato_telefone_ouvidoria || "136", `tel:${String(config.contato_telefone_ouvidoria || "136").replace(/\D/g, "")}`],
    [Phone, "Secretaria de Saúde", config.contato_telefone_principal],
    [Mail, "E-mail", config.contato_email_ouvidoria || config.contato_email_principal, `mailto:${config.contato_email_ouvidoria || config.contato_email_principal}`],
    [MapPin, "Atendimento presencial", [config.contato_endereco, config.contato_cidade].filter(Boolean).join(" · ")],
    [Clock, "Horário", config.contato_horario_atendimento],
  ].filter(([, , v]) => v);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <a href="#conteudo-principal" className="skip-link">Pular para o conteúdo</a>
      <Acessibilidade />
      <PortalHeader config={config} onNavigate={irPara} />
      <main id="conteudo-principal" className="flex-1" tabIndex={-1}>
        <Cabecalho cor={COR} Icone={MessageSquare} onNavigate={irPara}
          trilha={[{ label: "Início", onClick: () => irPara("dashboard") }, { label: "Transparência", onClick: () => irPara("transparencia") }, { label: "Ouvidoria e Acesso à Informação" }]}
          eyebrow={<><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />Ouvidoria do SUS · e-SIC</>}
          titulo="Ouvidoria e Acesso à Informação"
          desc="Peça informações, reclame, sugira, elogie ou denuncie. Você recebe um protocolo para acompanhar a resposta, e pode se manifestar sem se identificar."
          lei="Lei 12.527/2011 · Lei 13.460/2017"
          lado={
            <div className="grid grid-cols-3 gap-2 text-center">
              {[["20 dias", "prazo para responder"], ["+10", "dias, se prorrogado"], ["Grátis", "sem justificar o pedido"]].map(([v, r]) => (
                <div key={r} className="rounded-2xl px-2 py-4 border border-white/15" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
                  <p className="text-2xl font-bold">{v}</p><p className="text-[11px] text-white/80 leading-tight mt-1">{r}</p>
                </div>
              ))}
            </div>
          } />

        <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 grid lg:grid-cols-[1fr_360px] gap-6 items-start">
          <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 md:p-8 min-w-0">
            <div role="tablist" className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-gray-100 mb-6">
              {[["nova", "Nova manifestação", Send], ["consultar", "Acompanhar protocolo", Search]].map(([id, r, I]) => (
                <button key={id} type="button" role="tab" aria-selected={modo === id} onClick={() => setModo(id)}
                  className={`h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition ${modo === id ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-900"}`}>
                  <I className="w-4 h-4" aria-hidden="true" />{r}
                </button>
              ))}
            </div>

            {modo === "nova" && protocoloGerado && (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6 space-y-5">
                <span className="mx-auto w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center"><CheckCircle2 className="w-11 h-11 text-emerald-600" /></span>
                <div><h2 className="text-2xl font-bold text-gray-900">Manifestação recebida!</h2><p className="text-gray-600 mt-1">Guarde o protocolo para acompanhar a resposta.</p></div>
                <div className="inline-flex items-center gap-3 rounded-2xl border-2 border-dashed px-5 py-3" style={{ borderColor: `${COR}55` }}>
                  <span className="font-mono text-xl font-bold tracking-wider text-gray-900">{protocoloGerado}</span>
                  <button type="button" onClick={copiar} className="h-9 px-3 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1.5" style={{ backgroundColor: COR }}>{copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copiado ? "Copiado" : "Copiar"}</button>
                </div>
                <div className="max-w-sm mx-auto"><Linha status="pendente" /></div>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <button type="button" onClick={() => { setModo("consultar"); setBusca(protocoloGerado); setProtocoloGerado(""); }} className="h-11 px-5 rounded-xl border border-gray-200 text-sm font-semibold hover:bg-gray-50">Acompanhar este protocolo</button>
                  <button type="button" onClick={() => setProtocoloGerado("")} className="h-11 px-5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: COR }}>Nova manifestação</button>
                </div>
              </motion.div>
            )}

            {modo === "nova" && !protocoloGerado && (
              <form onSubmit={enviar} className="space-y-6">
                <fieldset>
                  <legend className="text-sm font-bold text-gray-900 mb-3"><span className="inline-flex w-6 h-6 rounded-full text-white text-xs items-center justify-center mr-2" style={{ backgroundColor: COR }}>1</span>O que você quer fazer?</legend>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {TIPOS.map((t) => {
                      const sel = f.tipo === t.id;
                      return (
                        <button key={t.id} type="button" onClick={() => set("tipo", t.id)} aria-pressed={sel}
                          className={`text-left rounded-2xl border-2 p-4 transition ${sel ? "shadow-md" : "border-gray-100 hover:border-gray-200 bg-white"}`}
                          style={sel ? { borderColor: t.cor, backgroundColor: `${t.cor}0d` } : undefined}>
                          <span className="w-9 h-9 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: t.cor }}><t.icon className="w-[18px] h-[18px]" aria-hidden="true" /></span>
                          <span className="block font-semibold text-gray-900 mt-2">{t.rotulo}</span>
                          <span className="block text-xs text-gray-500 mt-0.5 leading-snug">{t.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-bold text-gray-900 mb-3"><span className="inline-flex w-6 h-6 rounded-full text-white text-xs items-center justify-center mr-2" style={{ backgroundColor: COR }}>2</span>Conte o que aconteceu</legend>
                  <div><label htmlFor="o-assunto" className="text-xs font-semibold text-gray-600">Assunto</label>
                    <input id="o-assunto" required className={`${campo} mt-1`} value={f.assunto} onChange={(e) => set("assunto", e.target.value)} placeholder={tipo?.id === "informacao" ? "Ex.: Cópia do contrato de transporte de pacientes" : "Resuma em poucas palavras"} /></div>
                  <div><label htmlFor="o-desc" className="text-xs font-semibold text-gray-600">Descrição</label>
                    <textarea id="o-desc" required rows={5} className={`${campo} h-auto py-3 mt-1`} value={f.descricao} onChange={(e) => set("descricao", e.target.value)} placeholder="Onde, quando e o que aconteceu. Quanto mais detalhes, mais rápida a resposta." />
                    <p className="text-[11px] text-gray-400 text-right">{f.descricao.length} caracteres</p></div>
                  <label className="flex items-center gap-3 rounded-xl border border-dashed border-gray-200 p-3 cursor-pointer hover:bg-gray-50 text-sm text-gray-600">
                    {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
                    <span className="flex-1 truncate">{f.arquivo_nome || "Anexar foto ou documento (opcional, até 5 MB)"}</span>
                    {f.arquivo_url && <button type="button" onClick={(e) => { e.preventDefault(); setF((p) => ({ ...p, arquivo_url: "", arquivo_nome: "" })); }} aria-label="Remover anexo"><X className="w-4 h-4" /></button>}
                    <input type="file" className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.jpg,.jpeg,.png" onChange={(e) => anexar(e.target.files[0])} disabled={enviando} />
                  </label>
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-bold text-gray-900 mb-3"><span className="inline-flex w-6 h-6 rounded-full text-white text-xs items-center justify-center mr-2" style={{ backgroundColor: COR }}>3</span>Como falamos com você?</legend>
                  <button type="button" onClick={() => set("anonima", !f.anonima)} aria-pressed={f.anonima}
                    className={`w-full flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${f.anonima ? "border-gray-900 bg-gray-900 text-white" : "border-gray-100 hover:border-gray-200"}`}>
                    <EyeOff className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="flex-1"><span className="block font-semibold">Quero me manter anônimo</span><span className={`block text-xs ${f.anonima ? "text-white/70" : "text-gray-500"}`}>Você acompanha só pelo protocolo. Pedidos de informação precisam de identificação.</span></span>
                    <span className={`w-11 h-6 rounded-full p-0.5 transition ${f.anonima ? "bg-amber-400" : "bg-gray-200"}`}><span className={`block w-5 h-5 rounded-full bg-white shadow transition ${f.anonima ? "translate-x-5" : ""}`} /></span>
                  </button>
                  {!f.anonima && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2"><label htmlFor="o-nome" className="text-xs font-semibold text-gray-600">Nome completo</label><input id="o-nome" className={`${campo} mt-1`} value={f.nome_completo} onChange={(e) => set("nome_completo", e.target.value)} autoComplete="name" /></div>
                      <div><label htmlFor="o-email" className="text-xs font-semibold text-gray-600">E-mail</label><input id="o-email" type="email" className={`${campo} mt-1`} value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></div>
                      <div><label htmlFor="o-tel" className="text-xs font-semibold text-gray-600">Telefone / WhatsApp</label><input id="o-tel" className={`${campo} mt-1`} value={f.telefone} onChange={(e) => set("telefone", e.target.value)} autoComplete="tel" /></div>
                    </div>
                  )}
                </fieldset>

                <button type="submit" disabled={criar.isPending || enviando || (f.anonima && f.tipo === "informacao")}
                  className="w-full h-13 py-3.5 rounded-2xl text-white font-semibold inline-flex items-center justify-center gap-2 shadow-lg hover:opacity-95 disabled:opacity-50" style={{ backgroundColor: tipo?.cor || COR }}>
                  {criar.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {criar.isPending ? "Enviando..." : `Enviar ${tipo ? tipo.rotulo.toLowerCase() : "manifestação"}`}
                </button>
                <p className="text-xs text-gray-500 text-center">Seus dados pessoais são protegidos pela LGPD e usados só para responder a esta manifestação.</p>
              </form>
            )}

            {modo === "consultar" && (
              <div className="space-y-5">
                <form onSubmit={(e) => { e.preventDefault(); busca.trim() && consultar.mutate(busca); }} className="flex flex-col sm:flex-row gap-2">
                  <input value={busca} onChange={(e) => setBusca(e.target.value.toUpperCase())} placeholder="Digite o protocolo. Ex.: OUV-2026-..." aria-label="Número do protocolo" className={`${campo} font-mono`} />
                  <button type="submit" className="h-12 px-6 rounded-xl text-white font-semibold inline-flex items-center justify-center gap-2" style={{ backgroundColor: COR }}>{consultar.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}Consultar</button>
                </form>
                {encontrada === null && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-4">Protocolo não encontrado. Confira se digitou igual ao recebido.</p>}
                {encontrada && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-gray-100 overflow-hidden">
                    <div className="p-5 text-white" style={{ background: `linear-gradient(135deg, ${porTipo[encontrada.tipo]?.cor || COR}, color-mix(in srgb, ${porTipo[encontrada.tipo]?.cor || COR} 55%, #0b1f1a))` }}>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{porTipo[encontrada.tipo]?.rotulo || encontrada.tipo}</p>
                      <p className="text-xl font-bold mt-1">{encontrada.assunto}</p>
                      <p className="font-mono text-sm text-white/80 mt-1">{encontrada.protocolo} · registrada em {new Date(encontrada.created_date).toLocaleDateString("pt-BR")}</p>
                    </div>
                    <div className="p-5 space-y-5">
                      <Linha status={encontrada.status} />
                      {encontrada.status === "arquivada" && <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3">Esta manifestação foi arquivada.</p>}
                      <div><p className="text-xs font-semibold text-gray-500 mb-1">Sua mensagem</p><p className="text-sm text-gray-700 whitespace-pre-line">{encontrada.descricao}</p></div>
                      {encontrada.resposta ? (
                        <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 mb-1">Resposta da Secretaria</p>
                          <p className="text-sm text-gray-800 whitespace-pre-line">{encontrada.resposta}</p>
                          {encontrada.data_resposta && <p className="text-xs text-gray-500 mt-2">Respondida em {new Date(encontrada.data_resposta).toLocaleDateString("pt-BR")}</p>}
                        </div>
                      ) : <p className="text-sm text-gray-500 flex items-center gap-2"><Clock className="w-4 h-4" />Aguardando resposta. O prazo é de até 20 dias.</p>}
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
              <p className="font-semibold text-gray-900 mb-3">Outros canais</p>
              <ul className="space-y-3">
                {contatos.map(([I, r, v, href]) => (
                  <li key={r} className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-xl bg-institucional-soft text-institucional flex items-center justify-center shrink-0"><I className="w-4 h-4" aria-hidden="true" /></span>
                    <span className="min-w-0"><span className="block text-xs text-gray-500">{r}</span>{href ? <a href={href} className="text-sm font-semibold text-gray-900 hover:underline break-words">{v}</a> : <span className="text-sm font-semibold text-gray-900 whitespace-pre-line break-words">{v}</span>}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${COR}, #0E8A6A)` }}>
              <p className="font-semibold flex items-center gap-2"><ShieldCheck className="w-5 h-5" aria-hidden="true" />Como funciona</p>
              <ol className="mt-3 space-y-3 text-sm text-white/90">
                {["Você registra e recebe um protocolo na hora.", "A Ouvidoria encaminha ao setor responsável.", "A resposta sai em até 20 dias (prorrogáveis por mais 10) e aparece aqui, no protocolo."].map((t, i) => (
                  <li key={i} className="flex gap-3"><span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>{t}</li>
                ))}
              </ol>
            </div>
            <button type="button" onClick={() => irPara("transparencia")} className="group w-full text-left bg-white rounded-3xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition">
              <p className="font-semibold text-gray-900">Antes de pedir, procure no Portal da Transparência</p>
              <p className="text-sm text-gray-500 mt-1">Receitas, despesas, contratos, folha, documentos e o Conselho de Saúde já estão publicados.</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-institucional">Abrir o portal <ArrowRight className="w-4 h-4 transition group-hover:translate-x-0.5" /></span>
            </button>
          </aside>
        </div>
      </main>
      <Footer config={config} />
    </div>
  );
}
