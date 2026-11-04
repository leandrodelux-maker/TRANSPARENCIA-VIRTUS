import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, ClipboardPaste, ExternalLink, FileUp, Info, Loader2 } from "lucide-react";
import {
  DATASETS, anosDisponiveis, buscarTodosFMS, converterLinhas, criarEmLote, excluirEmLote, formatarCampo, lerTabela, sugerirMapeamento,
} from "@/lib/transparenciaFMS";

// Importa uma planilha CSV ou a tabela copiada direto do portal oficial (Ctrl+C na tabela, Ctrl+V aqui).
export default function ImportarPlanilha({ dataset, exercicioPadrao, linkOficial, onConcluir, onCancelar }) {
  const def = DATASETS[dataset];
  const [texto, setTexto] = useState("");
  const [exercicio, setExercicio] = useState(exercicioPadrao);
  const [mapa, setMapa] = useState(null);
  const [modo, setModo] = useState("novos");
  const [progresso, setProgresso] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState("");

  const tabela = useMemo(() => lerTabela(texto), [texto]);
  const mapaAtual = mapa || (tabela.cabecalho.length ? sugerirMapeamento(dataset, tabela.cabecalho) : {});
  const registros = useMemo(() => converterLinhas(dataset, tabela.linhas, mapaAtual, exercicio), [dataset, tabela, mapaAtual, exercicio]);
  const reconhecidos = Object.keys(mapaAtual).length;

  const lerArquivo = async (file) => {
    const buf = await file.arrayBuffer();
    // Planilhas do Excel em português costumam vir em Windows-1252; tenta UTF-8 primeiro.
    let t = new TextDecoder("utf-8").decode(buf);
    if (t.includes("�")) t = new TextDecoder("windows-1252").decode(buf);
    setMapa(null); setTexto(t);
  };

  const importar = async () => {
    setErro(""); setProgresso({ etapa: "Verificando registros existentes...", feito: 0, total: registros.length });
    try {
      const existentes = await buscarTodosFMS({ tipo: dataset, exercicio: Number(exercicio) });
      let paraCriar = registros, removidos = 0;
      if (modo === "substituir") {
        setProgresso({ etapa: "Removendo registros anteriores...", feito: 0, total: existentes.length });
        await excluirEmLote(existentes.map((r) => r.id), (feito, total) => setProgresso({ etapa: "Removendo registros anteriores...", feito, total }));
        removidos = existentes.length;
      } else {
        const chaves = new Set(existentes.map((r) => r.chave).filter(Boolean));
        const vistos = new Set();
        paraCriar = registros.filter((r) => !chaves.has(r.chave) && !vistos.has(r.chave) && vistos.add(r.chave));
      }
      await criarEmLote(paraCriar, (feito, total) => setProgresso({ etapa: "Gravando registros...", feito, total }));
      setResultado({ criados: paraCriar.length, ignorados: registros.length - paraCriar.length, removidos });
    } catch (e) {
      setErro(e?.message || "Falha ao importar. Verifique sua conexão e tente novamente.");
    } finally { setProgresso(null); }
  };

  if (resultado) {
    return (
      <div className="text-center py-6 space-y-3">
        <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
        <p className="text-lg font-semibold text-gray-900">Importação concluída</p>
        <p className="text-sm text-gray-600">
          <strong>{resultado.criados}</strong> {resultado.criados === 1 ? "registro gravado" : "registros gravados"} em {def.label.toLowerCase()} de {exercicio}
          {resultado.ignorados > 0 && <> · {resultado.ignorados} já existiam e foram ignorados</>}
          {resultado.removidos > 0 && <> · {resultado.removidos} anteriores substituídos</>}.
        </p>
        <Button onClick={onConcluir}>Fechar</Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-sky-50 border border-sky-100 p-4 text-sm text-sky-900 flex gap-3">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p><strong>Como trazer os dados do portal de Moiporá:</strong> abra a página de {def.label.toLowerCase()}, filtre o ano e o Fundo Municipal de Saúde, selecione a tabela com o mouse e copie (Ctrl+C). Depois cole aqui (Ctrl+V). Também aceita arquivo CSV exportado.</p>
          {linkOficial && <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold underline">Abrir {def.label.toLowerCase()} no portal oficial <ExternalLink className="w-3.5 h-3.5" /></a>}
        </div>
      </div>

      <div className="grid sm:grid-cols-[180px_1fr] gap-4">
        <div>
          <Label htmlFor="imp-exercicio">Exercício</Label>
          <select id="imp-exercicio" value={exercicio} onChange={(e) => setExercicio(Number(e.target.value))} className="mt-1 w-full h-10 border rounded-md px-3 text-sm bg-white">
            {anosDisponiveis(2017).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <Label>Arquivo CSV (opcional)</Label>
          <label className="mt-1 flex items-center gap-2 border border-dashed rounded-lg h-10 px-3 cursor-pointer text-sm text-gray-600 hover:bg-gray-50">
            <FileUp className="w-4 h-4" />Selecionar arquivo .csv ou .txt
            <input type="file" accept=".csv,.txt,text/csv,text/plain" className="hidden" onChange={(e) => e.target.files[0] && lerArquivo(e.target.files[0])} />
          </label>
        </div>
      </div>

      <div>
        <Label htmlFor="imp-texto" className="flex items-center gap-1.5"><ClipboardPaste className="w-4 h-4" />Cole a tabela aqui (a primeira linha deve ser o cabeçalho)</Label>
        <Textarea id="imp-texto" rows={6} value={texto} onChange={(e) => { setMapa(null); setTexto(e.target.value); }}
          placeholder={`${def.campos.filter((c) => def.colunas.includes(c.key)).map((c) => c.label).join("\t")}\n...`} className="mt-1 font-mono text-xs" />
      </div>

      {tabela.cabecalho.length > 0 && (
        <>
          <div>
            <p className="text-sm font-semibold text-gray-900 mb-2">Colunas reconhecidas: {reconhecidos} de {def.campos.length} campos · {tabela.linhas.length} linhas lidas</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {def.campos.map((c) => (
                <label key={c.key} className="text-xs font-medium text-gray-600">{c.label}
                  <select value={mapaAtual[c.key] ?? ""} onChange={(e) => setMapa({ ...mapaAtual, [c.key]: e.target.value === "" ? undefined : Number(e.target.value) })}
                    className={`mt-0.5 w-full h-9 border rounded-md px-2 text-sm ${mapaAtual[c.key] != null ? "border-emerald-300 bg-emerald-50/50" : "bg-white"}`}>
                    <option value="">— não importar —</option>
                    {tabela.cabecalho.map((h, i) => <option key={i} value={i}>{h || `Coluna ${i + 1}`}</option>)}
                  </select>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900 mb-2">Prévia ({registros.length} registros válidos)</p>
            <div className="overflow-x-auto border rounded-lg max-h-56">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 sticky top-0"><tr>{def.colunas.map((k) => <th key={k} className="px-2 py-1.5 text-left whitespace-nowrap">{def.campos.find((c) => c.key === k).label}</th>)}</tr></thead>
                <tbody>
                  {registros.slice(0, 8).map((r, i) => (
                    <tr key={i} className="border-t">{def.colunas.map((k) => <td key={k} className="px-2 py-1.5 max-w-[16rem] truncate">{formatarCampo(dataset, k, r[k])}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-gray-900 mb-1">Ao gravar</legend>
            <label className="flex items-start gap-2 text-sm"><input type="radio" name="modo" checked={modo === "novos"} onChange={() => setModo("novos")} className="mt-1" /><span><strong>Adicionar só os novos</strong> — registros que já existem (mesma chave) são ignorados.</span></label>
            <label className="flex items-start gap-2 text-sm"><input type="radio" name="modo" checked={modo === "substituir"} onChange={() => setModo("substituir")} className="mt-1" /><span><strong>Substituir tudo de {exercicio}</strong> — apaga os {def.label.toLowerCase()} desse exercício e grava a planilha no lugar.</span></label>
          </fieldset>
        </>
      )}

      {erro && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{erro}</p>}
      {progresso && (
        <div className="space-y-1.5">
          <p className="text-sm text-gray-600 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />{progresso.etapa} {progresso.total ? `${progresso.feito}/${progresso.total}` : ""}</p>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-institucional transition-all" style={{ width: `${progresso.total ? (progresso.feito / progresso.total) * 100 : 5}%` }} /></div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button type="button" variant="outline" onClick={onCancelar} disabled={!!progresso}>Cancelar</Button>
        <Button type="button" onClick={importar} disabled={!registros.length || !!progresso}>
          {progresso && <Loader2 className="w-4 h-4 animate-spin" />}Importar {registros.length || ""} registros
        </Button>
      </div>
    </div>
  );
}
