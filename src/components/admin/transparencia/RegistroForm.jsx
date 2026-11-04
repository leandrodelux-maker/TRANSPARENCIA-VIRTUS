import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, X } from "lucide-react";
import { DATASETS, anosDisponiveis, chaveRegistro } from "@/lib/transparenciaFMS";

// Formulário gerado a partir da definição do conjunto de dados (campos de DATASETS).
export default function RegistroForm({ dataset, inicial, exercicioPadrao, onSalvar, onCancelar }) {
  const def = DATASETS[dataset];
  const [f, setF] = useState(inicial || { tipo: dataset, exercicio: exercicioPadrao, publicado: true, origem: "manual" });
  const [enviando, setEnviando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const upload = async (file) => {
    setEnviando(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setF((p) => ({ ...p, arquivo_url: file_url, arquivo_nome: file.name }));
    } finally { setEnviando(false); }
  };

  const enviar = async (e) => {
    e.preventDefault();
    setSalvando(true);
    try {
      const dados = { ...f, tipo: dataset, exercicio: Number(f.exercicio) };
      dados.chave = chaveRegistro(dataset, dados);
      await onSalvar(dados);
    } finally { setSalvando(false); }
  };

  const campo = (c) => {
    const id = `campo-${c.key}`;
    const valor = f[c.key] ?? "";
    let controle;
    if (c.tipo === "textarea") controle = <Textarea id={id} rows={3} value={valor} onChange={(e) => set(c.key, e.target.value)} />;
    else if (c.tipo === "moeda") controle = (
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">R$</span>
        <Input id={id} type="number" step="0.01" inputMode="decimal" className="pl-9" value={valor}
          onChange={(e) => set(c.key, e.target.value === "" ? null : Number(e.target.value))} />
      </div>
    );
    else if (c.tipo === "data") controle = <Input id={id} type="date" value={valor} onChange={(e) => set(c.key, e.target.value || null)} />;
    else if (c.opcoes) controle = (
      <>
        <Input id={id} list={`${id}-opcoes`} value={valor} onChange={(e) => set(c.key, e.target.value)} placeholder="Selecione ou digite" />
        <datalist id={`${id}-opcoes`}>{c.opcoes.map((o) => <option key={o} value={o} />)}</datalist>
      </>
    );
    else controle = <Input id={id} type={c.tipo === "url" ? "url" : "text"} value={valor} onChange={(e) => set(c.key, e.target.value)} placeholder={c.tipo === "url" ? "https://" : undefined} />;
    return (
      <div key={c.key} className={c.tipo === "textarea" ? "sm:col-span-2" : ""}>
        <Label htmlFor={id}>{c.label}</Label>
        <div className="mt-1">{controle}</div>
      </div>
    );
  };

  return (
    <form className="space-y-4" onSubmit={enviar}>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="campo-exercicio">Exercício *</Label>
          <select id="campo-exercicio" required value={f.exercicio || ""} onChange={(e) => set("exercicio", Number(e.target.value))} className="mt-1 w-full h-10 border rounded-md px-3 text-sm bg-white">
            {anosDisponiveis(2017).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        {def.campos.map(campo)}
      </div>

      {def.anexo && (
        <div>
          <Label>{def.anexo}</Label>
          <div className="mt-1 flex items-center gap-2">
            <label className="flex-1 flex items-center gap-2 border border-dashed rounded-lg p-3 cursor-pointer text-sm text-gray-600 hover:bg-gray-50">
              {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span className="truncate">{f.arquivo_nome || (f.arquivo_url ? "Arquivo anexado" : "Selecionar arquivo (PDF)")}</span>
              <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,image/*" className="hidden" onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
            </label>
            {f.arquivo_url && <Button type="button" size="icon" variant="ghost" onClick={() => setF((p) => ({ ...p, arquivo_url: null, arquivo_nome: null }))} aria-label="Remover arquivo"><X className="w-4 h-4" /></Button>}
          </div>
        </div>
      )}

      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.publicado !== false} onChange={(e) => set("publicado", e.target.checked)} />Publicado no portal</label>
      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button type="button" variant="outline" onClick={onCancelar}>Cancelar</Button>
        <Button type="submit" disabled={enviando || salvando}>{salvando && <Loader2 className="w-4 h-4 animate-spin" />}Salvar</Button>
      </div>
    </form>
  );
}
