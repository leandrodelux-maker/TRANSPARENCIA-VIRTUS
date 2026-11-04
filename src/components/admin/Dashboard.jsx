import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  AlertTriangle, ArrowRight, ArrowUpRight, Building2, CalendarClock, Car, CheckCircle2, ClipboardList, CloudUpload, Database,
  Landmark, Library, MessageSquare, RefreshCw, ShieldAlert, Sun, Moon, Sunrise, Users, UsersRound, Wrench,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { MESES, dataBR, diasAte } from "@/lib/transparenciaFMS";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const hojeISO = () => new Date().toLocaleDateString("sv-SE");
const ROTULO_CONJUNTO = { receita: "Receitas", despesa: "Despesas", contrato: "Contratos", licitacao: "Licitações", aviso_licitacao: "Avisos", folha: "Folha", diaria: "Diárias" };
const fade = (i) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.04, duration: 0.3 } });

function useLista(chave, fn, opcoes = {}) {
  return useQuery({ queryKey: chave, queryFn: async () => lista(await fn()), staleTime: 60 * 1000, ...opcoes });
}

function Bloco({ titulo, icone: I, cor = "#0b4f5f", acao, onAcao, children, className = "" }) {
  return (
    <section className={`bg-white rounded-3xl border border-gray-100 shadow-sm p-5 ${className}`}>
      <header className="flex items-center justify-between gap-3 mb-4">
        <p className="font-semibold text-gray-900 flex items-center gap-2"><span className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: cor }}><I className="w-4 h-4" /></span>{titulo}</p>
        {acao && <button type="button" onClick={onAcao} className="text-xs font-semibold inline-flex items-center gap-1 hover:underline" style={{ color: cor }}>{acao}<ArrowRight className="w-3.5 h-3.5" /></button>}
      </header>
      {children}
    </section>
  );
}

export default function Dashboard({ onIr = () => {}, usuario }) {
  const hoje = hojeISO();
  const ano = new Date().getFullYear();
  const { data: unidades = [] } = useLista(["unidades"], () => base44.entities.UnidadeSaude.list());
  const { data: funcionarios = [] } = useLista(["funcionarios"], () => base44.entities.Funcionario.list());
  const { data: veiculos = [] } = useLista(["veiculos"], () => base44.entities.Veiculo.list());
  const { data: viagens = [] } = useLista(["viagens-dashboard"], () => base44.entities.ViagemVeiculo.list("-data", 1000));
  const { data: manutencoes = [] } = useLista(["manutencoes"], () => base44.entities.ManutencaoVeiculo.list("-data_agendada", 200));
  const { data: escalasHoje = [] } = useLista(["escalas-hoje", hoje], () => base44.entities.EscalaSaude.filter({ data: hoje }, { limit: 500 }));
  const { data: plantoesHoje = [] } = useLista(["escalas-mg-hoje", hoje], () => base44.entities.EscalaMotoristaGuarda.filter({ data: hoje }, { limit: 500 }));
  const { data: manifestacoes = [] } = useLista(["manifestacoes-dashboard"], () => base44.entities.Manifestacao.list("-created_date", 100));
  const { data: publicacoes = [] } = useLista(["publicacoes-resumo"], () => base44.entities.PublicacaoSaude.list("-created_date", 500));
  const { data: conselho = {} } = useQuery({ queryKey: ["conselho-info"], queryFn: async () => lista(await base44.entities.ConselhoSaudeInfo.list())[0] || {} });
  const { data: sincronizacoes = [] } = useQuery({
    queryKey: ["transparencia-situacao"], staleTime: 5 * 60 * 1000, retry: 1,
    queryFn: async () => (await base44.functions.invoke("consultarTransparencia", { acao: "situacao" }))?.data?.sincronizacoes || [],
  });

  const nomeFunc = useMemo(() => new Map(funcionarios.map((f) => [f.id, f.nome_completo])), [funcionarios]);
  const nomeUnid = useMemo(() => new Map(unidades.map((u) => [u.id, u.nome])), [unidades]);
  const ativos = funcionarios.filter((f) => f.ativo !== false && f.situacao !== "inativo");
  const pendentes = manifestacoes.filter((m) => m.status === "pendente" || m.status === "em_analise");
  const viagensAno = viagens.filter((v) => String(v.data || "").startsWith(String(ano)));
  const viagensHoje = viagens.filter((v) => v.data === hoje);
  const serie = MESES.map((m, i) => {
    const doMes = viagensAno.filter((v) => Number(String(v.data).slice(5, 7)) === i + 1);
    return { mes: m, Viagens: doMes.length, Km: doMes.reduce((s, v) => s + (Number(v.km_rodados) || 0), 0) };
  });

  const alertas = [
    ...veiculos.flatMap((v) => [["licenciamento", v.data_vencimento_licenciamento], ["seguro", v.data_vencimento_seguro]]
      .filter(([, d]) => d && diasAte(d) <= 30).map(([t, d]) => ({ id: `${v.id}-${t}`, icone: ShieldAlert, cor: diasAte(d) < 0 ? "#DC2626" : "#D97706", texto: `${v.modelo} (${v.placa}): ${t} ${diasAte(d) < 0 ? "vencido" : `vence em ${diasAte(d)} dias`}`, ir: "veiculos" }))),
    ...manutencoes.filter((m) => m.status === "agendada" && m.data_agendada && diasAte(m.data_agendada) >= 0 && diasAte(m.data_agendada) <= 15)
      .map((m) => ({ id: m.id, icone: Wrench, cor: "#EA580C", texto: `Manutenção agendada para ${dataBR(m.data_agendada)}${m.descricao ? `: ${m.descricao}` : ""}`, ir: "manutencoes" })),
    ...(conselho.proxima_reuniao && diasAte(conselho.proxima_reuniao) >= 0 ? [{ id: "conselho", icone: UsersRound, cor: "#6D4BC3", texto: `Reunião do Conselho de Saúde em ${dataBR(conselho.proxima_reuniao.slice(0, 10))}`, ir: "conselho" }] : []),
    ...funcionarios.filter((f) => f.situacao === "licenca").slice(0, 3).map((f) => ({ id: `lic-${f.id}`, icone: Users, cor: "#0891B2", texto: `${f.nome_completo} está de licença${f.situacao_observacao ? ` (${f.situacao_observacao})` : ""}`, ir: "funcionarios" })),
  ];

  const hora = new Date().getHours();
  const [Saud, saudacao] = hora < 12 ? [Sunrise, "Bom dia"] : hora < 18 ? [Sun, "Boa tarde"] : [Moon, "Boa noite"];
  const kpis = [
    { id: "unidades", rotulo: "Unidades", valor: unidades.filter((u) => u.ativa !== false).length, sub: "em funcionamento", icone: Building2, cor: "#0E8A6A" },
    { id: "funcionarios", rotulo: "Profissionais", valor: ativos.length, sub: `${funcionarios.filter((f) => f.situacao === "licenca").length} de licença`, icone: Users, cor: "#1C93CF" },
    { id: "escalas", rotulo: "Escalados hoje", valor: escalasHoje.length + plantoesHoje.length, sub: "plantões e turnos", icone: ClipboardList, cor: "#0891B2" },
    { id: "veiculos", rotulo: "Veículos", valor: `${veiculos.filter((v) => v.status === "ativo").length}/${veiculos.length}`, sub: "disponíveis", icone: Car, cor: "#EA580C" },
    { id: "viagens", rotulo: `Viagens ${ano}`, valor: viagensAno.length, sub: `${viagensHoje.length} hoje`, icone: Car, cor: "#C2410C" },
    { id: "ouvidoria", rotulo: "Ouvidoria", valor: pendentes.length, sub: "aguardando resposta", icone: MessageSquare, cor: "#D9534F" },
  ];
  const acoes = [
    ["documentos", "Publicar documento", CloudUpload, "#0E8A6A"], ["viagens", "Registrar viagem", Car, "#EA580C"],
    ["escalas", "Montar escala", ClipboardList, "#0891B2"], ["conselho", "Atualizar o Conselho", UsersRound, "#6D4BC3"],
  ];
  const ultimaSinc = sincronizacoes.map((s) => s.concluido_em).filter(Boolean).sort().pop();
  const escaladosLista = [...escalasHoje, ...plantoesHoje].slice(0, 8);

  return (
    <div className="space-y-6">
      <motion.section {...fade(0)} className="relative overflow-hidden rounded-3xl bg-portal-hero text-white p-6 md:p-8">
        <div className="absolute inset-0 opacity-[0.08] pointer-events-none" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative space-y-6">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/80"><Saud className="w-4 h-4 text-amber-300" />{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p>
            <h2 className="text-3xl md:text-4xl font-bold mt-2 max-w-3xl">{saudacao}{usuario ? `, ${usuario}` : ""}!</h2>
            <p className="text-white/85 mt-2 max-w-2xl">
              Hoje a rede tem <strong>{escalasHoje.length + plantoesHoje.length}</strong> profissionais escalados, <strong>{viagensHoje.length}</strong> {viagensHoje.length === 1 ? "viagem registrada" : "viagens registradas"} e{" "}
              <strong>{pendentes.length}</strong> {pendentes.length === 1 ? "manifestação" : "manifestações"} na Ouvidoria esperando resposta.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {acoes.map(([id, r, I, c]) => (
              <button key={id} type="button" onClick={() => onIr(id)} className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-semibold transition">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ backgroundColor: c }}><I className="w-3.5 h-3.5" /></span>{r}
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k, i) => (
          <motion.button key={k.id} {...fade(i + 1)} type="button" onClick={() => onIr(k.id)}
            className="group relative text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-lg hover:-translate-y-0.5 transition overflow-hidden">
            <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: k.cor }} aria-hidden="true" />
            <span className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${k.cor}14`, color: k.cor }}><k.icone className="w-[18px] h-[18px]" /></span>
              <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition" />
            </span>
            <span className="block text-2xl font-bold text-gray-900 tabular-nums mt-3">{k.valor}</span>
            <span className="block text-sm font-semibold text-gray-700">{k.rotulo}</span>
            <span className="block text-xs text-gray-500">{k.sub}</span>
          </motion.button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-4 items-start">
        <Bloco titulo={`Frota em ${ano}`} icone={Car} cor="#EA580C" acao="Ver viagens" onAcao={() => onIr("viagens")}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={serie} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs><linearGradient id="gKm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EA580C" stopOpacity={0.35} /><stop offset="100%" stopColor="#EA580C" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f3" />
                <XAxis dataKey="mes" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} width={50} />
                <Tooltip formatter={(v, n) => (n === "Km" ? `${v.toLocaleString("pt-BR")} km` : v)} contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }} />
                <Area type="monotone" dataKey="Km" stroke="#EA580C" strokeWidth={2.5} fill="url(#gKm)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Bloco>

        <Bloco titulo="Atenção" icone={AlertTriangle} cor="#D97706">
          {alertas.length ? (
            <ul className="space-y-2">
              {alertas.slice(0, 7).map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => onIr(a.ir)} className="w-full text-left flex items-start gap-3 rounded-xl p-2.5 hover:bg-gray-50 transition">
                    <a.icone className="w-4 h-4 mt-0.5 shrink-0" style={{ color: a.cor }} /><span className="text-sm text-gray-700">{a.texto}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-xl p-3"><CheckCircle2 className="w-4 h-4" />Nada pendente por aqui.</p>}
        </Bloco>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
        <Bloco titulo="Escalados hoje" icone={CalendarClock} cor="#0891B2" acao="Abrir escalas" onAcao={() => onIr("escalas")}>
          {escaladosLista.length ? (
            <ul className="divide-y divide-gray-100">
              {escaladosLista.map((e) => (
                <li key={e.id} className="py-2 flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0"><span className="block font-medium text-gray-900 truncate">{nomeFunc.get(e.funcionario_id) || "Profissional"}</span><span className="block text-xs text-gray-500 truncate">{nomeUnid.get(e.unidade_id) || e.categoria || e.tipo}</span></span>
                  <span className="text-xs font-semibold text-gray-600 shrink-0">{e.hora_entrada && e.hora_saida ? `${e.hora_entrada}–${e.hora_saida}` : e.turno}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-gray-500">Nenhuma escala lançada para hoje.</p>}
        </Bloco>

        <Bloco titulo="Ouvidoria" icone={MessageSquare} cor="#D9534F" acao="Responder" onAcao={() => onIr("ouvidoria")}>
          {pendentes.length ? (
            <ul className="space-y-2">
              {pendentes.slice(0, 5).map((m) => (
                <li key={m.id} className="rounded-xl bg-gray-50 p-3">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">{m.assunto || "Sem assunto"}</p>
                  <p className="text-xs text-gray-500">{m.protocolo} · {m.created_date ? new Date(m.created_date).toLocaleDateString("pt-BR") : ""}{m.created_date && ` · há ${Math.max(0, -diasAte(m.created_date.slice(0, 10)))} dias`}</p>
                </li>
              ))}
            </ul>
          ) : <p className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-xl p-3"><CheckCircle2 className="w-4 h-4" />Todas as manifestações respondidas.</p>}
        </Bloco>

        <Bloco titulo="Portal da Transparência" icone={Landmark} cor="#0b4f5f" acao="Documentos" onAcao={() => onIr("documentos")}>
          <div className="rounded-2xl bg-gray-50 p-3 flex items-center gap-3 mb-3">
            <RefreshCw className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900">Sincronização automática</p>
              <p className="text-xs text-gray-500">{ultimaSinc ? `Última atualização em ${new Date(ultimaSinc).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : "Dados do portal de Moiporá, todos os dias."}</p>
            </div>
          </div>
          {sincronizacoes.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5 mb-3">
              {[...new Map(sincronizacoes.filter((s) => Number(s.exercicio) === ano || !s.exercicio).map((s) => [s.dataset, s])).values()].map((s) => (
                <span key={s.dataset} className="flex items-center justify-between gap-2 text-xs rounded-lg border border-gray-100 px-2.5 py-1.5">
                  <span className="flex items-center gap-1.5 text-gray-700"><Database className="w-3 h-3 text-gray-400" />{ROTULO_CONJUNTO[s.dataset] || s.dataset}</span>
                  <span className={`font-semibold ${s.status === "ok" || s.status === "concluida" ? "text-emerald-700" : "text-amber-700"}`}>{Number(s.lidos || 0).toLocaleString("pt-BR")}</span>
                </span>
              ))}
            </div>
          )}
          <p className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-gray-700"><Library className="w-4 h-4 text-gray-400" />Documentos publicados à mão</span><strong className="tabular-nums">{publicacoes.length}</strong></p>
        </Bloco>
      </div>
    </div>
  );
}
