import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Building2, Clock, FileSpreadsheet, IdCard, Link2, Check, Search, Stethoscope, Users, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import Cabecalho from "./fms/Cabecalho";
import { useRegistrosFMS } from "./fms/comum";
import { Avatar, Remuneracao } from "./fms/painel/blocos";
import { competencia } from "./fms/painel/fichas";
import { cruzarProfissionais } from "@/lib/profissionais";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const COR = "#1C93CF";
const ANO = new Date().getFullYear();
const LOTE = 36;

export const SETORES = {
  medico: { label: "Médicos", cor: "#2563EB" }, enfermagem: { label: "Enfermagem", cor: "#0891B2" }, tecnico_enfermagem: { label: "Téc. e aux. de enfermagem", cor: "#0EA5E9" },
  acs: { label: "Agentes Comunitários", cor: "#16A34A" }, ace: { label: "Combate a Endemias", cor: "#65A30D" }, saude_bucal: { label: "Saúde Bucal", cor: "#14B8A6" },
  farmacia: { label: "Farmácia", cor: "#9333EA" }, laboratorio: { label: "Laboratório", cor: "#7C3AED" }, administrativo: { label: "Administrativo", cor: "#64748B" },
  motorista: { label: "Motoristas", cor: "#EA580C" }, guarda: { label: "Vigilância", cor: "#B45309" }, limpeza: { label: "Limpeza", cor: "#A16207" },
  manutencao: { label: "Manutenção", cor: "#78716C" }, outras_areas: { label: "Outras áreas", cor: "#94A3B8" },
};
const VINCULOS = { efetivo: "Efetivo", contrato: "Contratado / comissionado", terceirizado: "Terceirizado", estagiario: "Estagiário" };
const SITUACAO = { ativo: ["Em exercício", "bg-emerald-50 text-emerald-700"], ferias: ["Em férias", "bg-sky-50 text-sky-700"], licenca: ["De licença", "bg-amber-50 text-amber-700"], inativo: ["Inativo", "bg-gray-100 text-gray-600"] };

function Selo({ situacao }) {
  const [rot, cls] = SITUACAO[situacao] || SITUACAO.ativo;
  return <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${cls}`}>{rot}</span>;
}

function Painel({ p, unidade, onFechar, onNavigate }) {
  const [copiado, setCopiado] = useState(false);
  const cor = SETORES[p?.setor]?.cor || COR;
  const copiar = () => navigator.clipboard?.writeText(window.location.href).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }).catch(() => {});
  return (
    <Sheet open={!!p} onOpenChange={(a) => !a && onFechar()}>
      <SheetContent side="right" className="w-full sm:max-w-xl p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden">
        {p && (
          <>
            <div className="relative text-white p-6" style={{ background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 60%, #0b1f1a))` }}>
              <div className="flex justify-between items-center mb-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">Profissional da saúde</span>
                <span className="flex gap-1.5">
                  <button type="button" onClick={copiar} className="inline-flex items-center gap-1.5 h-8 rounded-full px-3 text-xs font-semibold bg-white/15 hover:bg-white/25">{copiado ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}{copiado ? "Copiado" : "Copiar link"}</button>
                  <button type="button" onClick={onFechar} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="w-4 h-4" /><span className="sr-only">Fechar</span></button>
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Avatar nome={p.nome} claro grande />
                <div className="min-w-0">
                  <SheetTitle className="text-xl font-bold text-white leading-snug">{p.nome}</SheetTitle>
                  <SheetDescription className="text-white/85 text-sm">{p.cargo || SETORES[p.setor]?.label}</SheetDescription>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4 text-xs font-semibold">
                <span className="bg-white/15 rounded-full px-3 py-1.5">{SITUACAO[p.situacao]?.[0] || "Em exercício"}</span>
                {p.vinculoFolha || p.vinculo ? <span className="bg-white/15 rounded-full px-3 py-1.5">{p.vinculoFolha || VINCULOS[p.vinculo]}</span> : null}
                {p.folha && <span className="bg-white/15 rounded-full px-3 py-1.5 inline-flex items-center gap-1"><BadgeCheck className="w-3.5 h-3.5" />Na folha do FMS</span>}
              </div>
            </div>
            <div className="p-6 space-y-4">
              <dl className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100">
                {[
                  [Building2, "Onde trabalha", unidade || p.lotacao],
                  [Stethoscope, "Área", SETORES[p.setor]?.label],
                  [IdCard, "Registro profissional", p.registro],
                  [IdCard, "Matrícula", p.matricula],
                  [Clock, "Carga horária", p.horas && `${p.horas} horas semanais`],
                  [Users, "Admissão", p.admissao],
                  [FileSpreadsheet, "Lotação na folha", unidade && p.lotacao],
                ].filter(([, , v]) => v).map(([I, r, v]) => (
                  <div key={r} className="flex items-start gap-3 px-4 py-3">
                    <I className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" aria-hidden="true" />
                    <dt className="text-sm text-gray-500 w-40 shrink-0">{r}</dt><dd className="text-sm font-medium text-gray-900 min-w-0">{v}</dd>
                  </div>
                ))}
              </dl>
              {p.folha && (
                <section className="bg-white rounded-2xl border border-gray-100 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-3">Remuneração · {competencia(p.folha.base?.data)}</p>
                  <Remuneracao bruto={p.folha.bruto} descontos={p.folha.descontos} liquido={p.folha.liquido} />
                  <button type="button" onClick={() => onNavigate("transparencia", { item: "folha", registro: p.folha.base.id })}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: COR }}>
                    Ver contracheque e remuneração no ano <ArrowRight className="w-4 h-4" />
                  </button>
                </section>
              )}
              {!p.folha && <p className="text-xs text-gray-500 bg-white rounded-xl border border-gray-100 p-3">Profissional do cadastro da Secretaria, sem lançamento na folha do Fundo Municipal de Saúde (pode ser terceirizado, cedido ou pago por outro órgão).</p>}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default function ProfissionaisPublicos({ onNavigate }) {
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState("");
  const [setor, setSetor] = useState("");
  const [unidade, setUnidade] = useState("");
  const [vinculo, setVinculo] = useState("");
  const [limite, setLimite] = useState(LOTE);

  const { data: funcionarios = [], isLoading } = useQuery({ queryKey: ["funcionarios"], queryFn: async () => lista(await base44.entities.Funcionario.list()) });
  const { data: unidades = [] } = useQuery({ queryKey: ["unidades"], queryFn: async () => lista(await base44.entities.UnidadeSaude.list()) });
  const folhaAno = useRegistrosFMS("folha", ANO);
  const folhaAnterior = useRegistrosFMS("folha", ANO - 1, { enabled: folhaAno.isSuccess && !folhaAno.data?.length });
  const folha = folhaAno.data?.length ? folhaAno.data : folhaAnterior.data || [];

  const nomeUnidade = useMemo(() => new Map(unidades.map((u) => [u.id, u.nome])), [unidades]);
  const { competencia: comp, lista: todos } = useMemo(
    () => cruzarProfissionais(funcionarios.filter((f) => f.ativo !== false && f.situacao !== "inativo"), folha),
    [funcionarios, folha],
  );

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return todos.filter((p) => (!setor || p.setor === setor) && (!unidade || p.unidade_id === unidade) && (!vinculo || p.vinculo === vinculo) &&
      (!t || `${p.nome} ${p.cargo || ""} ${nomeUnidade.get(p.unidade_id) || ""} ${p.lotacao || ""}`.toLowerCase().includes(t)));
  }, [todos, busca, setor, unidade, vinculo, nomeUnidade]);

  const porSetor = useMemo(() => {
    const m = new Map();
    todos.forEach((p) => m.set(p.setor || "outras_areas", (m.get(p.setor || "outras_areas") || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [todos]);
  const naFolha = todos.filter((p) => p.folha).length;
  const unidadesAtendidas = new Set(todos.map((p) => p.unidade_id).filter(Boolean)).size;
  const emFerias = todos.filter((p) => p.situacao === "ferias").length;

  const aberto = todos.find((p) => p.id === params.get("profissional")) || null;
  const abrir = (p) => setParams((q) => { const n = new URLSearchParams(q); n.set("profissional", p.id); return n; }, { replace: true });
  const fechar = () => setParams((q) => { const n = new URLSearchParams(q); n.delete("profissional"); return n; }, { replace: true });
  const carregando = isLoading || folhaAno.isLoading;
  const temFiltro = busca || setor || unidade || vinculo;

  return (
    <>
      <Cabecalho cor={COR} Icone={Users} onNavigate={onNavigate}
        trilha={[{ label: "Início", onClick: () => onNavigate("dashboard") }, { label: "Profissionais da Saúde" }]}
        eyebrow={<><Users className="h-3.5 w-3.5" aria-hidden="true" />Quem cuida de você</>}
        titulo="Profissionais da Saúde"
        desc="Médicos, enfermeiros, agentes e equipes de apoio da rede municipal, com a unidade onde trabalham. O cadastro é conferido com a folha de pagamento do Fundo Municipal de Saúde."
        lei={comp ? `Conferido com a folha de ${competencia(comp)}` : "Lei 12.527/2011, art. 8º"}
        lado={
          <div className="grid grid-cols-2 gap-3">
            {[["Profissionais", todos.length], ["Na folha do FMS", naFolha], ["Unidades", unidadesAtendidas || "—"], ["Em férias", emFerias]].map(([r, v]) => (
              <div key={r} className="rounded-2xl bg-white/12 border border-white/15 px-4 py-3" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/75">{r}</p>
                <p className="text-2xl font-bold tabular-nums">{carregando ? "…" : v}</p>
              </div>
            ))}
          </div>
        } />

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-8">
        {porSetor.length > 0 && (
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
            <p className="font-semibold text-gray-900 mb-3">Por área de atuação</p>
            <div className="flex h-3 rounded-full overflow-hidden bg-gray-100 mb-4" aria-hidden="true">
              {porSetor.map(([s, n]) => <span key={s} style={{ width: `${(n / todos.length) * 100}%`, backgroundColor: SETORES[s]?.cor }} />)}
            </div>
            <div className="flex flex-wrap gap-2">
              {porSetor.map(([s, n]) => (
                <button key={s} type="button" onClick={() => setSetor(setor === s ? "" : s)} aria-pressed={setor === s}
                  className={`inline-flex items-center gap-2 h-9 px-3 rounded-full text-sm font-medium border transition ${setor === s ? "text-white border-transparent" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}
                  style={setor === s ? { backgroundColor: SETORES[s]?.cor } : undefined}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: setor === s ? "#fff" : SETORES[s]?.cor }} aria-hidden="true" />
                  {SETORES[s]?.label || s}<span className="text-xs font-bold opacity-70">{n}</span>
                </button>
              ))}
            </div>
          </motion.section>
        )}

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(LOTE); }} placeholder="Buscar por nome, cargo ou unidade..." aria-label="Buscar profissional"
              className="w-full h-12 pl-10 pr-3 rounded-2xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-sky-100" />
          </div>
          {unidades.length > 0 && (
            <select value={unidade} onChange={(e) => setUnidade(e.target.value)} aria-label="Unidade" className="h-12 rounded-2xl border border-gray-200 bg-white px-3 text-sm md:w-64">
              <option value="">Todas as unidades</option>
              {unidades.filter((u) => todos.some((p) => p.unidade_id === u.id)).map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}
            </select>
          )}
          <select value={vinculo} onChange={(e) => setVinculo(e.target.value)} aria-label="Vínculo" className="h-12 rounded-2xl border border-gray-200 bg-white px-3 text-sm md:w-56">
            <option value="">Todos os vínculos</option>
            {Object.entries(VINCULOS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <p><strong className="text-gray-900">{filtrados.length}</strong> {filtrados.length === 1 ? "profissional" : "profissionais"}</p>
          {temFiltro && <button type="button" onClick={() => { setBusca(""); setSetor(""); setUnidade(""); setVinculo(""); }} className="inline-flex items-center gap-1 font-semibold" style={{ color: COR }}><X className="w-4 h-4" />Limpar filtros</button>}
        </div>

        {carregando && !todos.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-28 rounded-2xl bg-white border border-gray-100 animate-pulse" />)}</div>
        ) : !filtrados.length ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-12 text-center text-gray-500"><Users className="w-10 h-10 mx-auto text-gray-300 mb-2" />Nenhum profissional encontrado.</div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtrados.slice(0, limite).map((p) => (
                <button key={p.id} type="button" onClick={() => abrir(p)}
                  className="group text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md hover:-translate-y-0.5 transition flex gap-3">
                  <Avatar nome={p.nome} cor={SETORES[p.setor]?.cor || COR} />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-gray-900 truncate group-hover:underline underline-offset-2">{p.nome}</span>
                    <span className="block text-xs text-gray-500 truncate">{p.cargo || SETORES[p.setor]?.label}</span>
                    <span className="flex items-center gap-1 text-xs text-gray-600 mt-1.5 truncate"><Building2 className="w-3.5 h-3.5 shrink-0 text-gray-400" />{nomeUnidade.get(p.unidade_id) || p.lotacao || "Secretaria Municipal de Saúde"}</span>
                    <span className="flex flex-wrap gap-1 mt-2">
                      <Selo situacao={p.situacao} />
                      {p.folha && <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">Folha FMS</span>}
                      {p.horas && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{p.horas}h</span>}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            {filtrados.length > limite && (
              <div className="text-center"><button type="button" onClick={() => setLimite((l) => l + LOTE)} className="h-11 px-6 rounded-xl border border-gray-200 bg-white text-sm font-semibold hover:bg-gray-50">Mostrar mais ({filtrados.length - limite})</button></div>
            )}
          </>
        )}
        <p className="text-xs text-gray-500 border-t border-gray-200 pt-5">
          Remuneração e dados funcionais vêm da folha do Fundo Municipal de Saúde publicada no portal oficial de Moiporá. Profissionais sem lançamento na folha do FMS podem ser terceirizados, cedidos ou pagos por outro órgão.
        </p>
      </div>
      <Painel p={aberto} unidade={aberto && nomeUnidade.get(aberto.unidade_id)} onFechar={fechar} onNavigate={onNavigate} />
    </>
  );
}
