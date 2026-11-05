import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { CheckCircle2, Database, ExternalLink, Eye, Landmark, Loader2, RefreshCw, XCircle } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import PainelDocumentos from "./transparencia/PainelDocumentos";
import AdminConselho from "./AdminConselho";
import { PORTAL_PADRAO, TEMAS, TODOS_ITENS, findItem } from "@/lib/transparenciaCatalogo";

const avisar = (title, description, variant) => toast({ title, description, variant });
const ROTULO = { receita: "Receitas", despesa: "Despesas", contrato: "Contratos", licitacao: "Licitações", aviso_licitacao: "Avisos de licitação", folha: "Folha de pagamento", diaria: "Diárias" };
// No painel aparecem só os itens que dependem de publicação manual (documentos) e a página do Conselho.
// Os dados financeiros, folha, diárias, licitações e contratos chegam sozinhos do portal de Moiporá.
// Medicamentos também ficam de fora: a lista e o estoque chegam pela API da farmácia.
// Itens em que a Secretaria publica arquivos pelo admin. `manual: true` inclui um item que também tem
// dados automáticos (ex.: a REMUME, ao lado do estoque da farmácia que vem pela API).
export const ehManual = (i) => i.manual || ((i.tipo === "documentos" || i.tipo === "pagina") && !i.moduloRelacionado);
const MANUAIS = (t) => t.items.filter(ehManual);

// ---------- Sincronização automática ----------

function PainelSincronizacao() {
  const { data = [], isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["transparencia-situacao"], staleTime: 60 * 1000, retry: 1,
    queryFn: async () => (await base44.functions.invoke("consultarTransparencia", { acao: "situacao" }))?.data?.sincronizacoes || [],
  });
  const automaticos = TODOS_ITENS.filter((i) => i.tipo === "dados");
  return (
    <div className="space-y-5">
      <div className="rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center gap-4" style={{ background: "linear-gradient(135deg, #0E8A6A, #0b4f5f)" }}>
        <RefreshCw className="w-9 h-9 shrink-0" />
        <div className="flex-1">
          <p className="text-lg font-bold">Atualizado automaticamente todos os dias</p>
          <p className="text-sm text-white/85">Receitas, despesas, contratos, licitações, folha e diárias do FMS vêm do portal oficial de Moiporá e aparecem no site sem nenhum cadastro aqui.</p>
        </div>
        <Button variant="secondary" onClick={() => refetch()} disabled={isFetching}>{isFetching ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}Atualizar situação</Button>
      </div>
      {isLoading ? <div className="p-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>
        : isError ? <p className="text-sm text-red-700 bg-red-50 rounded-xl p-4">Não foi possível consultar o banco analítico agora.</p>
        : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {data.map((s) => {
              const ok = s.status === "concluida";
              const item = automaticos.find((i) => i.dataset === s.dataset);
              return (
                <div key={`${s.dataset}-${s.exercicio}`} className="bg-white rounded-2xl border border-gray-100 p-4">
                  <p className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-gray-900"><Database className="w-4 h-4 text-gray-400" />{ROTULO[s.dataset] || s.dataset}</span>
                    <span className={`inline-flex items-center gap-1 text-xs font-bold ${ok ? "text-emerald-700" : "text-red-600"}`}>{ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}{ok ? "Em dia" : s.status}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{s.exercicio ? `Exercício ${s.exercicio} · ` : ""}{Number(s.lidos || 0).toLocaleString("pt-BR")} registros</p>
                  <p className="text-xs text-gray-500">{s.concluido_em ? `Atualizado em ${new Date(s.concluido_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : "Em andamento"}</p>
                  {item && <a href={`/?tab=transparencia&item=${item.slug}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-institucional hover:underline"><ExternalLink className="w-3 h-3" />Ver no portal</a>}
                </div>
              );
            })}
          </div>
        )}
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

export default function AdminTransparenciaFMS({ inicial }) {
  const valido = (s) => !!(s && findItem(s) && ehManual(findItem(s)));
  const [selecao, setSelecao] = useState(valido(inicial) ? inicial : "sincronizacao");
  React.useEffect(() => { if (valido(inicial)) setSelecao(inicial); }, [inicial]);  
  const item = findItem(selecao);
  const temas = TEMAS.map((t) => ({ ...t, manuais: MANUAIS(t) })).filter((t) => t.manuais.length);
  const { data: todas = [] } = useQuery({ queryKey: ["publicacoes-resumo"], queryFn: async () => { const r = await base44.entities.PublicacaoSaude.list("-created_date", 1000); return Array.isArray(r) ? r : r?.items || []; } });
  const qtd = (slug) => todas.filter((d) => d.item === slug).length;
  const link = item ? `/?tab=transparencia&item=${item.slug}` : "/?tab=transparencia";
  const cor = item?.tema.color || (selecao === "sincronizacao" ? "#0E8A6A" : "#0b4f5f");

  const botao = (id, rotulo, c, Icone, n) => (
    <button key={id} type="button" onClick={() => setSelecao(id)} aria-current={selecao === id ? "page" : undefined}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-left transition ${selecao === id ? "text-white shadow-md" : "text-gray-700 hover:bg-gray-100"}`}
      style={selecao === id ? { backgroundColor: c } : undefined}>
      {Icone ? <Icone className="w-4 h-4 shrink-0" /> : <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: selecao === id ? "#fff" : c }} />}
      <span className="flex-1 min-w-0 truncate">{rotulo}</span>
      {n != null && <span className={`text-[11px] font-bold rounded-full px-1.5 ${selecao === id ? "bg-white/25" : "bg-gray-100 text-gray-500"}`}>{n}</span>}
    </button>
  );

  return (
    <div>
      <PageHeader title="Portal da Transparência" description="Publique os documentos de cada item do portal. Os dados financeiros e a folha chegam sozinhos do portal de Moiporá.">
        <Button variant="outline" asChild><a href={link} target="_blank" rel="noopener noreferrer"><Eye className="w-4 h-4" />Ver no portal</a></Button>
      </PageHeader>

      <div className="grid lg:grid-cols-[290px_1fr] gap-6 items-start">
        <aside className="bg-white rounded-3xl border border-gray-100 shadow-sm p-3 lg:sticky lg:top-24">
          <label className="lg:hidden block text-xs font-semibold text-gray-600 mb-1" htmlFor="sel-item">O que publicar</label>
          <select id="sel-item" value={selecao} onChange={(e) => setSelecao(e.target.value)} className="lg:hidden w-full h-11 border rounded-lg px-3 text-sm bg-white">
            <option value="sincronizacao">Sincronização automática</option>
            <option value="fundo">Dados do Fundo</option>
            {temas.map((t) => <optgroup key={t.id} label={t.label}>{t.manuais.map((i) => <option key={i.slug} value={i.slug}>{i.label}</option>)}</optgroup>)}
          </select>
          <nav className="hidden lg:block space-y-4" aria-label="Itens do portal da transparência">
            <div className="space-y-0.5">{botao("sincronizacao", "Sincronização automática", "#0E8A6A", RefreshCw)}{botao("fundo", "Dados do Fundo", "#0b4f5f", Landmark)}</div>
            {temas.map((t) => (
              <div key={t.id}>
                <p className="flex items-center gap-1.5 px-3 mb-1 text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: t.color }}><t.icon className="w-3.5 h-3.5" />{t.menu}</p>
                <div className="space-y-0.5">{t.manuais.map((i) => botao(i.slug, i.curto || i.label, t.color, null, i.tipo === "documentos" ? qtd(i.slug) : null))}</div>
              </div>
            ))}
          </nav>
        </aside>

        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden min-w-0">
          <header className="relative px-5 py-5 text-white overflow-hidden" style={{ background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 60%, #0b1f1a))` }}>
            {item && <item.tema.icon className="absolute -right-4 -bottom-6 w-28 h-28 opacity-10" aria-hidden="true" />}
            <p className="relative text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">{item ? item.tema.label : "Configuração"}</p>
            <h3 className="relative text-xl font-bold">{item ? item.label : selecao === "fundo" ? "Dados do Fundo Municipal de Saúde" : "Sincronização automática"}</h3>
            <p className="relative text-sm text-white/85 mt-0.5">{item ? item.desc : selecao === "fundo" ? "Identificação do FMS, link do portal oficial e o percentual aplicado em saúde." : "Situação dos dados que vêm do portal oficial de Moiporá."}</p>
          </header>
          <div className="p-5">
            {selecao === "sincronizacao" ? <PainelSincronizacao />
              : selecao === "fundo" ? <PainelFundo />
              : item?.tipo === "pagina" ? <AdminConselho embutido />
              : item ? <PainelDocumentos key={item.slug} item={item} />
              : null}
          </div>
        </section>
      </div>
    </div>
  );
}
