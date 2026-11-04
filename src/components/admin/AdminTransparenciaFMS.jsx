import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import {
  ArrowRight, Database, Download, ExternalLink, Eye, EyeOff, FileSpreadsheet, FileText, Landmark, Loader2, Pencil, Plus, Search, Star, Trash2, Zap,
} from "lucide-react";
import PageHeader from "./ui/PageHeader";
import RegistroForm from "./transparencia/RegistroForm";
import ImportarPlanilha from "./transparencia/ImportarPlanilha";
import PublicacaoForm from "./transparencia/PublicacaoForm";
import { PORTAL_PADRAO, TEMAS, findItem, portalUrl } from "@/lib/transparenciaCatalogo";
import { DATASETS, anosDisponiveis, baixarCSV, brl, buscarTodosFMS, dataBR, excluirEmLote, formatarCampo, somar } from "@/lib/transparenciaFMS";

const ABA_ADMIN_DO_MODULO = { escalas: "escalas", medicamentos: "medicamentos", conselho: "conselho" };
const TIPO_ROTULO = { dados: "Dados", documentos: "Documentos", modulo: "Automático", rota: "Ao vivo" };
const semMeta = ({ id, created_date, updated_date, created_by_id, created_by, ...resto }) => resto;
const listaDe = (p) => (Array.isArray(p) ? p : p?.items || []);
const avisar = (title, description, variant) => toast({ title, description, variant });

// ---------- Dados financeiros (receitas, despesas, contratos, licitações, avisos) ----------

function PainelDados({ item, config }) {
  const qc = useQueryClient();
  const def = DATASETS[item.dataset];
  const [exercicio, setExercicio] = useState(new Date().getFullYear());
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(50);
  const [editando, setEditando] = useState(null);
  const [importando, setImportando] = useState(false);
  const [selecionados, setSelecionados] = useState(new Set());
  const [excluindo, setExcluindo] = useState(null);
  const chave = ["fms-admin", item.dataset, exercicio];
  const { data: registros = [], isLoading } = useQuery({ queryKey: chave, queryFn: () => buscarTodosFMS({ tipo: item.dataset, exercicio }) });
  const recarregar = () => { qc.invalidateQueries({ queryKey: ["fms-admin", item.dataset] }); qc.invalidateQueries({ queryKey: ["fms-publico", item.dataset] }); setSelecionados(new Set()); };
  const linkOficial = portalUrl(item, config.fms_portal_url || PORTAL_PADRAO);

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return t ? registros.filter((r) => def.busca.some((k) => String(r[k] || "").toLowerCase().includes(t))) : registros;
  }, [registros, busca, def]);
  const visiveis = filtrados.slice(0, limite);
  const colunas = def.colunas.slice(0, 5);

  const salvar = async (dados) => {
    try {
      editando?.id ? await base44.entities.TransparenciaFMS.update(editando.id, semMeta(dados)) : await base44.entities.TransparenciaFMS.create(semMeta(dados));
      avisar("Registro salvo", `${def.singular[0].toUpperCase() + def.singular.slice(1)} publicado no portal.`);
      if (Number(dados.exercicio) !== exercicio) setExercicio(Number(dados.exercicio));
      setEditando(null); recarregar();
    } catch (e) { avisar("Não foi possível salvar", e?.message, "destructive"); }
  };
  const alternar = async (r) => { await base44.entities.TransparenciaFMS.update(r.id, { publicado: !r.publicado }); recarregar(); };
  const excluir = async (ids) => {
    if (!confirm(`Excluir ${ids.length} ${ids.length === 1 ? "registro" : "registros"}? Esta ação não pode ser desfeita.`)) return;
    setExcluindo({ feito: 0, total: ids.length });
    try { await excluirEmLote(ids, (feito, total) => setExcluindo({ feito, total })); avisar("Registros excluídos"); }
    catch (e) { avisar("Falha ao excluir", e?.message, "destructive"); }
    finally { setExcluindo(null); recarregar(); }
  };
  const marcar = (id) => setSelecionados((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const todosMarcados = visiveis.length > 0 && visiveis.every((r) => selecionados.has(r.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-semibold text-gray-600">Exercício
          <select value={exercicio} onChange={(e) => { setExercicio(Number(e.target.value)); setSelecionados(new Set()); }} className="mt-1 block h-10 border rounded-md px-3 text-sm bg-white">
            {anosDisponiveis(2017).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <div className="relative flex-1 min-w-[12rem]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar..." className="pl-9 h-10" />
        </div>
        <Button variant="outline" onClick={() => setImportando(true)}><FileSpreadsheet className="w-4 h-4" />Importar planilha</Button>
        <Button variant="outline" onClick={() => baixarCSV(`${item.slug}-${exercicio}`, item.dataset, filtrados)} disabled={!filtrados.length}><Download className="w-4 h-4" />CSV</Button>
        <Button onClick={() => setEditando({})}><Plus className="w-4 h-4" />Novo</Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs text-gray-500">Registros em {exercicio}</p><p className="text-lg font-bold">{registros.length.toLocaleString("pt-BR")}</p></div>
        <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs text-gray-500">{def.campos.find((c) => c.key === def.valorPrincipal)?.label} (soma)</p><p className="text-lg font-bold tabular-nums">{brl(somar(registros, def.valorPrincipal))}</p></div>
        <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs text-gray-500">Ocultos do portal</p><p className="text-lg font-bold">{registros.filter((r) => r.publicado === false).length}</p></div>
        <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs text-gray-500">Último lançamento</p><p className="text-lg font-bold">{dataBR(registros.map((r) => r.data).filter(Boolean).sort().pop())}</p></div>
      </div>

      {(selecionados.size > 0 || excluindo) && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-red-50 border border-red-100 px-4 py-2.5 text-sm">
          {excluindo ? <span className="flex items-center gap-2 text-red-700"><Loader2 className="w-4 h-4 animate-spin" />Excluindo {excluindo.feito}/{excluindo.total}...</span>
            : <><span className="text-red-800"><strong>{selecionados.size}</strong> selecionados</span><Button size="sm" variant="destructive" onClick={() => excluir([...selecionados])}><Trash2 className="w-4 h-4" />Excluir selecionados</Button></>}
        </div>
      )}

      <div className="admin-card !mb-0">
        {isLoading ? <div className="p-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>
          : registros.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <Database className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="text-gray-600">Nenhum registro de {def.label.toLowerCase()} em {exercicio}.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="outline" onClick={() => setImportando(true)}><FileSpreadsheet className="w-4 h-4" />Importar do portal oficial</Button>
                <Button onClick={() => setEditando({})}><Plus className="w-4 h-4" />Cadastrar manualmente</Button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr>
                  <th className="w-10"><input type="checkbox" aria-label="Selecionar todos" checked={todosMarcados} onChange={() => setSelecionados(todosMarcados ? new Set() : new Set(visiveis.map((r) => r.id)))} /></th>
                  {colunas.map((k) => <th key={k} className="text-left whitespace-nowrap">{def.campos.find((c) => c.key === k).label}</th>)}
                  <th className="text-left">Portal</th><th />
                </tr></thead>
                <tbody>
                  {visiveis.map((r) => (
                    <tr key={r.id} className={`border-t ${r.publicado === false ? "opacity-60" : ""}`}>
                      <td><input type="checkbox" aria-label="Selecionar" checked={selecionados.has(r.id)} onChange={() => marcar(r.id)} /></td>
                      {colunas.map((k) => {
                        const tipo = def.campos.find((c) => c.key === k).tipo;
                        return <td key={k} className={tipo === "moeda" ? "text-right tabular-nums whitespace-nowrap" : tipo === "textarea" ? "max-w-xs" : "whitespace-nowrap"}><span className={tipo === "textarea" ? "line-clamp-2" : ""}>{formatarCampo(item.dataset, k, r[k])}</span></td>;
                      })}
                      <td>
                        <button type="button" onClick={() => alternar(r)} className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${r.publicado === false ? "bg-gray-100 text-gray-600" : "bg-emerald-50 text-emerald-700"}`}>
                          {r.publicado === false ? <><EyeOff className="w-3 h-3" />Oculto</> : <><Eye className="w-3 h-3" />Publicado</>}
                        </button>
                      </td>
                      <td className="text-right whitespace-nowrap">
                        {r.arquivo_url && <a href={r.arquivo_url} target="_blank" rel="noopener noreferrer" className="inline-flex p-2 text-gray-400 hover:text-gray-700" aria-label="Abrir anexo"><FileText className="w-4 h-4" /></a>}
                        <Button size="icon" variant="ghost" onClick={() => setEditando(r)} aria-label="Editar"><Pencil /></Button>
                        <Button size="icon" variant="ghost" onClick={() => excluir([r.id])} aria-label="Excluir"><Trash2 className="text-red-500" /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtrados.length > limite && (
                <div className="p-3 text-center border-t"><Button variant="ghost" onClick={() => setLimite((l) => l + 100)}>Mostrar mais ({filtrados.length - limite} restantes)</Button></div>
              )}
            </div>
          )}
      </div>

      <Dialog open={!!editando} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editando?.id ? `Editar ${def.singular}` : `Novo registro · ${def.label}`}</DialogTitle></DialogHeader>
          {editando && <RegistroForm dataset={item.dataset} inicial={editando.id ? editando : undefined} exercicioPadrao={exercicio} onSalvar={salvar} onCancelar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
      <Dialog open={importando} onOpenChange={(o) => !o && setImportando(false)}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Importar {def.label.toLowerCase()} do FMS</DialogTitle></DialogHeader>
          {importando && <ImportarPlanilha dataset={item.dataset} exercicioPadrao={exercicio} linkOficial={linkOficial}
            onConcluir={() => { setImportando(false); recarregar(); }} onCancelar={() => setImportando(false)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Documentos (planos, relatórios, listas, conselho) ----------

function PainelDocumentos({ item }) {
  const qc = useQueryClient();
  const [editando, setEditando] = useState(null);
  const { data: docs = [], isLoading } = useQuery({
    queryKey: ["publicacoes-admin", item.slug],
    queryFn: async () => listaDe(await base44.entities.PublicacaoSaude.filter({ item: item.slug }, { sort: "-data_publicacao", limit: 500 })),
  });
  const recarregar = () => { qc.invalidateQueries({ queryKey: ["publicacoes-admin", item.slug] }); qc.invalidateQueries({ queryKey: ["publicacoes-saude", item.slug] }); };

  const salvar = async (f) => {
    try {
      editando?.id ? await base44.entities.PublicacaoSaude.update(editando.id, semMeta(f)) : await base44.entities.PublicacaoSaude.create(semMeta(f));
      avisar("Documento salvo"); setEditando(null); recarregar();
    } catch (e) { avisar("Não foi possível salvar", e?.message, "destructive"); }
  };
  const excluir = async (d) => { if (confirm(`Excluir "${d.titulo}"?`)) { await base44.entities.PublicacaoSaude.delete(d.id); recarregar(); } };
  const alternar = async (d, campo) => { await base44.entities.PublicacaoSaude.update(d.id, { [campo]: !d[campo] }); recarregar(); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">{docs.length} {docs.length === 1 ? "documento" : "documentos"} neste item.</p>
        <Button onClick={() => setEditando({})}><Plus className="w-4 h-4" />Novo documento</Button>
      </div>
      {item.legado && (
        <p className="text-xs text-gray-600 bg-amber-50 border border-amber-100 rounded-lg p-3">
          Os documentos já cadastrados em <strong>Admin › Documentos e Publicações › Conselho de Saúde</strong> do tipo "{item.legado === "atas" ? "Atas de Reunião" : "Resoluções"}" também aparecem automaticamente nesta página do portal.
        </p>
      )}
      {item.externo && (
        <p className="text-xs text-gray-600 bg-sky-50 border border-sky-100 rounded-lg p-3 flex items-center gap-2">
          <ExternalLink className="w-4 h-4 shrink-0" />O portal mostra em destaque o link para <a href={item.externo.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{item.externo.label}</a>. Publique aqui documentos complementares, se houver.
        </p>
      )}
      <div className="admin-card !mb-0">
        {isLoading ? <div className="p-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>
          : docs.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <FileText className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="text-gray-600">Nenhum documento publicado em "{item.label}".</p>
              <Button onClick={() => setEditando({})}><Plus className="w-4 h-4" />Publicar o primeiro</Button>
            </div>
          ) : (
            <table className="w-full">
              <thead><tr><th className="text-left">Título</th><th className="text-left">Ano</th><th className="text-left">Publicação</th><th className="text-left">Status</th><th /></tr></thead>
              <tbody>{docs.map((d) => (
                <tr key={d.id} className="border-t">
                  <td>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="font-medium">{d.titulo}</span>
                      {d.numero && <span className="text-gray-400">· {d.numero}</span>}
                      {d.destaque && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" aria-label="Em destaque" />}
                    </div>
                    {d.periodo && <p className="text-xs text-gray-500 pl-6">{d.periodo}</p>}
                  </td>
                  <td>{d.exercicio || "—"}</td>
                  <td>{dataBR(d.data_publicacao)}</td>
                  <td>
                    <button type="button" onClick={() => alternar(d, "publicado")} className={`text-xs font-medium px-2 py-1 rounded-full ${d.publicado === false ? "bg-gray-100 text-gray-600" : "bg-emerald-50 text-emerald-700"}`}>
                      {d.publicado === false ? "Rascunho" : "Publicado"}
                    </button>
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <Button size="icon" variant="ghost" onClick={() => alternar(d, "destaque")} aria-label="Destacar"><Star className={d.destaque ? "text-amber-500 fill-amber-400" : "text-gray-400"} /></Button>
                    {(d.arquivo_url || d.link) && <a href={d.arquivo_url || d.link} target="_blank" rel="noopener noreferrer" className="inline-flex p-2 text-gray-400 hover:text-gray-700" aria-label="Abrir"><ExternalLink className="w-4 h-4" /></a>}
                    <Button size="icon" variant="ghost" onClick={() => setEditando(d)} aria-label="Editar"><Pencil /></Button>
                    <Button size="icon" variant="ghost" onClick={() => excluir(d)} aria-label="Excluir"><Trash2 className="text-red-500" /></Button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          )}
      </div>
      <Dialog open={!!editando} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editando?.id ? "Editar documento" : `Novo documento · ${item.label}`}</DialogTitle></DialogHeader>
          {editando && <PublicacaoForm item={item} inicial={editando.id ? editando : undefined} onSalvar={salvar} onCancelar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------- Item alimentado por outro módulo ----------

function PainelModulo({ item, onIrPara }) {
  const aba = ABA_ADMIN_DO_MODULO[item.tab];
  return (
    <div className="rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center space-y-3">
      <span className="inline-flex w-14 h-14 rounded-2xl items-center justify-center text-white" style={{ backgroundColor: item.tema.color }}><Zap className="w-7 h-7" /></span>
      <p className="text-lg font-semibold text-gray-900">Atualizado automaticamente</p>
      <p className="text-sm text-gray-600 max-w-md mx-auto">"{item.label}" é publicado no portal direto do módulo de {item.tab === "escalas" ? "Escalas" : item.tab === "medicamentos" ? "Medicamentos (Farmácia)" : "Conselho de Saúde"}. Não é preciso cadastrar nada aqui.</p>
      <div className="flex justify-center gap-2">
        {aba && onIrPara && <Button onClick={() => onIrPara(aba)}>Abrir o módulo <ArrowRight className="w-4 h-4" /></Button>}
        <Button variant="outline" asChild><a href={`/?tab=${item.tab}`} target="_blank" rel="noopener noreferrer"><Eye className="w-4 h-4" />Ver no portal</a></Button>
      </div>
    </div>
  );
}

// ---------- Item calculado a partir da folha / outra página do site ----------

function PainelCalculado({ item, onSelecionar }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center space-y-3">
      <span className="inline-flex w-14 h-14 rounded-2xl items-center justify-center text-white" style={{ backgroundColor: item.tema.color }}><Zap className="w-7 h-7" /></span>
      <p className="text-lg font-semibold text-gray-900">Calculado a partir da Folha de Pagamento</p>
      <p className="text-sm text-gray-600 max-w-md mx-auto">
        {item.derivado === "ferias"
          ? "Os servidores de férias são os lançamentos da folha com o tipo \"Férias\"."
          : "A relação de servidores é montada com os nomes, cargos e lotações da folha de cada competência."}{" "}
        Basta manter a folha do FMS atualizada.
      </p>
      <div className="flex justify-center gap-2">
        <Button onClick={() => onSelecionar("folha")}>Abrir a Folha de Pagamento <ArrowRight className="w-4 h-4" /></Button>
        <Button variant="outline" asChild><a href={`/?tab=transparencia&item=${item.slug}`} target="_blank" rel="noopener noreferrer"><Eye className="w-4 h-4" />Ver no portal</a></Button>
      </div>
    </div>
  );
}

function PainelRota({ item }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center space-y-3">
      <span className="inline-flex w-14 h-14 rounded-2xl items-center justify-center text-white" style={{ backgroundColor: item.tema.color }}><Zap className="w-7 h-7" /></span>
      <p className="text-lg font-semibold text-gray-900">Atualizado em tempo real</p>
      <p className="text-sm text-gray-600 max-w-md mx-auto">"{item.label}" vem direto do sistema de ponto. O portal leva o cidadão para a página <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">{item.to}</code>.</p>
      <Button variant="outline" asChild><a href={item.to} target="_blank" rel="noopener noreferrer"><Eye className="w-4 h-4" />Abrir a página</a></Button>
    </div>
  );
}

// ---------- Dados do Fundo ----------

function PainelFundo() {
  const qc = useQueryClient();
  const { data: configs = [], isLoading } = useQuery({ queryKey: ["configuracao-transparencia"], queryFn: () => base44.entities.ConfiguracaoTransparencia.list() });
  const atual = configs[0];
  const [f, setF] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const v = f || {
    fms_nome: atual?.fms_nome || "Fundo Municipal de Saúde de Moiporá", fms_cnpj: atual?.fms_cnpj || "", fms_gestor: atual?.fms_gestor || "",
    fms_portal_url: atual?.fms_portal_url || PORTAL_PADRAO, fms_asps_percentual: atual?.fms_asps_percentual ?? "", fms_asps_exercicio: atual?.fms_asps_exercicio || "",
    fms_asps_fonte: atual?.fms_asps_fonte || "", fms_observacao: atual?.fms_observacao || "",
  };
  const set = (k, val) => setF({ ...v, [k]: val });

  const salvar = async (e) => {
    e.preventDefault();
    setSalvando(true);
    const dados = { ...v, fms_asps_percentual: v.fms_asps_percentual === "" ? null : Number(v.fms_asps_percentual), fms_asps_exercicio: v.fms_asps_exercicio ? Number(v.fms_asps_exercicio) : null };
    try {
      atual ? await base44.entities.ConfiguracaoTransparencia.update(atual.id, dados) : await base44.entities.ConfiguracaoTransparencia.create({ titulo_principal: "Portal de Transparência", ...dados });
      qc.invalidateQueries({ queryKey: ["configuracao-transparencia"] });
      setF(null); avisar("Dados do Fundo salvos");
    } catch (err) { avisar("Não foi possível salvar", err?.message, "destructive"); }
    finally { setSalvando(false); }
  };

  if (isLoading) return <div className="p-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>;
  const p = Number(v.fms_asps_percentual);

  return (
    <form onSubmit={salvar} className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2"><Label htmlFor="f-nome">Nome oficial</Label><Input id="f-nome" value={v.fms_nome} onChange={(e) => set("fms_nome", e.target.value)} /></div>
        <div><Label htmlFor="f-cnpj">CNPJ do FMS</Label><Input id="f-cnpj" value={v.fms_cnpj} onChange={(e) => set("fms_cnpj", e.target.value)} placeholder="00.000.000/0001-00" /></div>
        <div><Label htmlFor="f-gestor">Gestor(a) do Fundo</Label><Input id="f-gestor" value={v.fms_gestor} onChange={(e) => set("fms_gestor", e.target.value)} placeholder="Secretário(a) Municipal de Saúde" /></div>
        <div className="sm:col-span-2"><Label htmlFor="f-portal">Portal oficial do município</Label><Input id="f-portal" type="url" value={v.fms_portal_url} onChange={(e) => set("fms_portal_url", e.target.value)} /><p className="text-xs text-gray-500 mt-1">Usado nos links "Fonte oficial" de cada página.</p></div>
      </div>
      <fieldset className="rounded-2xl border border-gray-100 p-4 space-y-4">
        <legend className="px-2 text-sm font-semibold text-gray-900">Aplicação mínima em saúde (LC 141/2012)</legend>
        <div className="grid sm:grid-cols-3 gap-4">
          <div><Label htmlFor="f-asps">Percentual aplicado (%)</Label><Input id="f-asps" type="number" step="0.01" value={v.fms_asps_percentual} onChange={(e) => set("fms_asps_percentual", e.target.value)} placeholder="Ex.: 18,42" /></div>
          <div><Label htmlFor="f-asps-ano">Exercício</Label><Input id="f-asps-ano" type="number" value={v.fms_asps_exercicio} onChange={(e) => set("fms_asps_exercicio", e.target.value)} placeholder={String(new Date().getFullYear())} /></div>
          <div><Label htmlFor="f-asps-fonte">Fonte</Label><Input id="f-asps-fonte" value={v.fms_asps_fonte} onChange={(e) => set("fms_asps_fonte", e.target.value)} placeholder="RREO 5º bim. / SIOPS" /></div>
        </div>
        {v.fms_asps_percentual !== "" && !isNaN(p) && (
          <p className={`text-sm font-medium ${p >= 15 ? "text-emerald-700" : "text-red-600"}`}>{p >= 15 ? "✓ Cumpre o mínimo constitucional de 15%" : "⚠ Abaixo do mínimo constitucional de 15%"} — o portal exibe um medidor com esse valor.</p>
        )}
      </fieldset>
      <div><Label htmlFor="f-obs">Nota de rodapé do portal</Label><Textarea id="f-obs" value={v.fms_observacao} onChange={(e) => set("fms_observacao", e.target.value)} placeholder="Ex.: Dados atualizados mensalmente a partir do sistema de contabilidade do município." /></div>
      <div className="flex justify-end gap-2">
        {f && <Button type="button" variant="outline" onClick={() => setF(null)}>Descartar</Button>}
        <Button type="submit" disabled={!f || salvando}>{salvando && <Loader2 className="w-4 h-4 animate-spin" />}Salvar</Button>
      </div>
    </form>
  );
}

// ---------- Módulo ----------

export default function AdminTransparenciaFMS({ onIrPara }) {
  const [selecao, setSelecao] = useState("fundo");
  const { data: configs = [] } = useQuery({ queryKey: ["configuracao-transparencia"], queryFn: () => base44.entities.ConfiguracaoTransparencia.list() });
  const config = configs[0] || {};
  const item = findItem(selecao);
  const linkPortalPublico = item ? (item.tipo === "modulo" ? `/?tab=${item.tab}` : item.tipo === "rota" ? item.to : `/?tab=transparencia&item=${item.slug}`) : "/?tab=transparencia";

  const botao = (id, rotulo, cor, Icone, tipo) => (
    <button key={id} type="button" onClick={() => setSelecao(id)} aria-current={selecao === id ? "page" : undefined}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-left transition ${selecao === id ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"}`}>
      {Icone ? <Icone className="w-4 h-4 shrink-0" /> : <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cor }} />}
      <span className="flex-1 min-w-0 truncate">{rotulo}</span>
      {tipo && <span className={`text-[10px] font-semibold uppercase tracking-wide ${selecao === id ? "text-white/60" : "text-gray-400"}`}>{TIPO_ROTULO[tipo]}</span>}
    </button>
  );

  return (
    <div>
      <PageHeader title="Portal da Transparência · FMS" description="Receitas, despesas, licitações e contratos do Fundo Municipal de Saúde, planos, regulação e Conselho de Saúde.">
        <Button variant="outline" asChild><a href={linkPortalPublico} target="_blank" rel="noopener noreferrer"><Eye className="w-4 h-4" />Ver no portal</a></Button>
      </PageHeader>

      <div className="grid lg:grid-cols-[280px_1fr] gap-6 items-start">
        <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 lg:sticky lg:top-4">
          <label className="lg:hidden block text-xs font-semibold text-gray-600 mb-1" htmlFor="sel-item">Item do portal</label>
          <select id="sel-item" value={selecao} onChange={(e) => setSelecao(e.target.value)} className="lg:hidden w-full h-11 border rounded-lg px-3 text-sm bg-white">
            <option value="fundo">Dados do Fundo</option>
            {TEMAS.map((t) => <optgroup key={t.id} label={t.label}>{t.items.map((i) => <option key={i.slug} value={i.slug}>{i.label}</option>)}</optgroup>)}
          </select>
          <nav className="hidden lg:block space-y-4" aria-label="Itens do portal da transparência">
            <div>{botao("fundo", "Dados do Fundo", null, Landmark)}</div>
            {TEMAS.map((t) => (
              <div key={t.id}>
                <p className="flex items-center gap-1.5 px-3 mb-1 text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: t.color }}><t.icon className="w-3.5 h-3.5" />{t.menu}</p>
                <div className="space-y-0.5">{t.items.map((i) => botao(i.slug, i.label, t.color, null, i.derivado ? "modulo" : i.tipo))}</div>
              </div>
            ))}
          </nav>
        </aside>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 min-w-0">
          <header className="flex items-start gap-3 mb-5 pb-4 border-b border-gray-100">
            <span className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: item?.tema.color || "#0b4f5f" }}>
              {item ? <item.tema.icon className="w-5 h-5" /> : <Landmark className="w-5 h-5" />}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{item ? item.tema.label : "Configuração"}</p>
              <h3 className="text-xl font-bold text-gray-900">{item ? item.label : "Dados do Fundo Municipal de Saúde"}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{item ? item.desc : "Identificação do FMS, link do portal oficial e o percentual aplicado em saúde."}</p>
            </div>
          </header>
          {!item ? <PainelFundo />
            : item.derivado ? <PainelCalculado item={item} onSelecionar={setSelecao} />
            : item.tipo === "rota" ? <PainelRota item={item} />
            : item.tipo === "dados" ? <PainelDados key={item.slug} item={item} config={config} />
            : item.tipo === "documentos" ? <PainelDocumentos key={item.slug} item={item} />
            : <PainelModulo item={item} onIrPara={onIrPara} />}
        </section>
      </div>
    </div>
  );
}
