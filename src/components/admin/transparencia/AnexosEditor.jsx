import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowDown, ArrowUp, CloudUpload, FileText, Link2, Loader2, Paperclip, Trash2 } from "lucide-react";
import { ETAPAS, SITUACOES_PROJETO, extensaoDe } from "@/lib/projetos";

const hoje = () => new Date().toISOString().slice(0, 10);
const tituloDoArquivo = (nome) => { const b = nome.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim(); return b.charAt(0).toUpperCase() + b.slice(1); };

// Situação, valor, fonte, responsável e vigência de um projeto ou programa.
export function DadosProjeto({ f, set }) {
  return (
    <fieldset className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4 space-y-3">
      <legend className="px-1 text-[11px] font-bold uppercase tracking-wide text-gray-500">Dados do projeto</legend>
      <div>
        <Label>Situação</Label>
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {Object.entries(SITUACOES_PROJETO).map(([k, s]) => {
            const ativo = f.situacao_projeto === k;
            return (
              <button key={k} type="button" onClick={() => set("situacao_projeto", ativo ? null : k)} aria-pressed={ativo}
                className={`h-8 px-3 rounded-full text-xs font-semibold border transition ${ativo ? "text-white border-transparent" : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"}`}
                style={ativo ? { backgroundColor: s.cor } : undefined}>{s.rotulo}</button>
            );
          })}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><Label htmlFor="pj-valor">Valor total (R$)</Label><Input id="pj-valor" type="number" step="0.01" min="0" value={f.valor_total ?? ""} onChange={(e) => set("valor_total", e.target.value)} placeholder="Ex.: 250000" /></div>
        <div><Label htmlFor="pj-fonte">Fonte do recurso</Label><Input id="pj-fonte" list="pj-fontes" value={f.fonte_recurso || ""} onChange={(e) => set("fonte_recurso", e.target.value)} placeholder="Ex.: Emenda parlamentar" />
          <datalist id="pj-fontes">{["Recurso próprio", "Ministério da Saúde", "Emenda parlamentar", "Secretaria Estadual de Saúde", "Convênio"].map((o) => <option key={o} value={o} />)}</datalist></div>
        <div className="sm:col-span-2"><Label htmlFor="pj-resp">Responsável</Label><Input id="pj-resp" value={f.responsavel || ""} onChange={(e) => set("responsavel", e.target.value)} placeholder="Ex.: Coordenação da Atenção Básica" /></div>
        <div><Label htmlFor="pj-ini">Início</Label><Input id="pj-ini" type="date" value={f.data_inicio || ""} onChange={(e) => set("data_inicio", e.target.value)} /></div>
        <div><Label htmlFor="pj-fim">Término previsto</Label><Input id="pj-fim" type="date" value={f.data_fim || ""} onChange={(e) => set("data_fim", e.target.value)} /></div>
      </div>
    </fieldset>
  );
}

// Vários anexos numa mesma publicação: envio de muitos arquivos de uma vez (ou arrastando), título,
// etapa e data de cada um, links externos e a ordem em que aparecem no portal.
export default function AnexosEditor({ anexos, onChange, projeto = false, cor = "#0b4f5f", onEnviando }) {
  const entrada = useRef(null);
  const [envio, setEnvio] = useState(null);
  const [sobre, setSobre] = useState(false);
  const [etapaPadrao, setEtapaPadrao] = useState(projeto ? ETAPAS[0] : "");

  const muda = (i, k, v) => onChange(anexos.map((a, j) => (j === i ? { ...a, [k]: v } : a)));
  const mover = (i, d) => { const n = [...anexos]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  const tirar = (i) => onChange(anexos.filter((_, j) => j !== i));
  const addLink = () => onChange([...anexos, { titulo: "", etapa: etapaPadrao, link: "", data: hoje() }]);

  const enviar = async (lista) => {
    const arquivos = [...(lista || [])];
    if (!arquivos.length) return;
    onEnviando?.(true);
    const novos = [];
    try {
      for (let i = 0; i < arquivos.length; i++) {
        setEnvio({ atual: i + 1, total: arquivos.length, nome: arquivos[i].name });
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: arquivos[i] });
        novos.push({ titulo: tituloDoArquivo(arquivos[i].name), etapa: etapaPadrao, arquivo_url: file_url, arquivo_nome: arquivos[i].name, data: hoje() });
      }
    } finally {
      onChange([...anexos, ...novos]);
      setEnvio(null); onEnviando?.(false);
    }
  };

  return (
    <fieldset className="rounded-2xl border border-gray-100 p-4 space-y-3">
      <legend className="px-1 text-[11px] font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1.5">
        <Paperclip className="w-3.5 h-3.5" />{projeto ? "Etapas e anexos do projeto" : "Anexos"}{anexos.length > 0 && ` (${anexos.length})`}
      </legend>

      {projeto && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-gray-500 mr-1">Novos arquivos entram na etapa:</span>
          {ETAPAS.map((e) => (
            <button key={e} type="button" onClick={() => setEtapaPadrao(e)} aria-pressed={etapaPadrao === e}
              className={`h-7 px-2.5 rounded-full text-[11px] font-semibold border ${etapaPadrao === e ? "text-white border-transparent" : "bg-white text-gray-600 border-gray-200"}`}
              style={etapaPadrao === e ? { backgroundColor: cor } : undefined}>{e}</button>
          ))}
        </div>
      )}

      <div onDragOver={(e) => { e.preventDefault(); setSobre(true); }} onDragLeave={() => setSobre(false)}
        onDrop={(e) => { e.preventDefault(); setSobre(false); enviar(e.dataTransfer.files); }}
        className={`rounded-xl border-2 border-dashed p-4 text-center transition ${sobre ? "bg-teal-50 border-teal-400" : "border-gray-200"}`}>
        {envio ? (
          <p className="text-sm text-gray-600 flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Enviando {envio.atual} de {envio.total}: <span className="truncate max-w-[14rem]">{envio.nome}</span></p>
        ) : (
          <>
            <CloudUpload className="w-6 h-6 mx-auto text-gray-400" />
            <p className="text-sm text-gray-600 mt-1">Arraste vários arquivos aqui ou</p>
            <div className="flex justify-center gap-2 mt-2">
              <button type="button" onClick={() => entrada.current?.click()} className="h-8 px-3 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: cor }}>Escolher arquivos</button>
              <button type="button" onClick={addLink} className="h-8 px-3 rounded-lg text-xs font-semibold border border-gray-200 bg-white text-gray-700 inline-flex items-center gap-1"><Link2 className="w-3.5 h-3.5" />Adicionar link</button>
            </div>
          </>
        )}
        <input ref={entrada} type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.odt,.ods,.ppt,.pptx,image/*" className="hidden" onChange={(e) => { enviar(e.target.files); e.target.value = ""; }} />
      </div>

      {anexos.length > 0 && (
        <ol className="space-y-2">
          {anexos.map((a, i) => (
            <li key={i} className="rounded-xl border border-gray-100 bg-white p-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-lg flex flex-col items-center justify-center shrink-0 text-[9px] font-bold" style={{ backgroundColor: `${cor}14`, color: cor }}>
                  {a.arquivo_url ? <><FileText className="w-4 h-4" />{extensaoDe(a)}</> : <Link2 className="w-4 h-4" />}
                </span>
                <Input value={a.titulo || ""} onChange={(e) => muda(i, "titulo", e.target.value)} placeholder="Título do anexo" aria-label="Título do anexo" className="h-9" />
                <span className="flex shrink-0">
                  <button type="button" disabled={i === 0} onClick={() => mover(i, -1)} className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30" aria-label="Subir"><ArrowUp className="w-4 h-4" /></button>
                  <button type="button" disabled={i === anexos.length - 1} onClick={() => mover(i, 1)} className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30" aria-label="Descer"><ArrowDown className="w-4 h-4" /></button>
                  <button type="button" onClick={() => tirar(i)} className="p-1.5 text-red-400 hover:text-red-600" aria-label="Remover anexo"><Trash2 className="w-4 h-4" /></button>
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-[1fr_150px]">
                {a.arquivo_url
                  ? <a href={a.arquivo_url} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-500 truncate self-center hover:underline">{a.arquivo_nome || "Arquivo enviado"}</a>
                  : <Input type="url" value={a.link || ""} onChange={(e) => muda(i, "link", e.target.value)} placeholder="https://" aria-label="Endereço do link" className="h-9" />}
                <Input type="date" value={a.data || ""} onChange={(e) => muda(i, "data", e.target.value)} aria-label="Data do anexo" className="h-9" />
              </div>
              {projeto && (
                <div className="flex flex-wrap gap-1">
                  {ETAPAS.map((e) => (
                    <button key={e} type="button" onClick={() => muda(i, "etapa", e)} aria-pressed={a.etapa === e}
                      className={`h-6 px-2 rounded-full text-[11px] font-semibold ${a.etapa === e ? "text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                      style={a.etapa === e ? { backgroundColor: cor } : undefined}>{e}</button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </fieldset>
  );
}
