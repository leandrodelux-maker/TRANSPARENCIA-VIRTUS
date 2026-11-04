import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertCircle, ArrowUpDown, CalendarCheck, ChevronDown, Clock, Download, Fingerprint, HelpCircle, LayoutGrid, LayoutList, Loader2, Search, Target, Users, X,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import PortalHeader from "@/components/transparencia/PortalHeader";
import Footer from "@/components/transparencia/Footer";
import Acessibilidade from "@/components/transparencia/Acessibilidade";
import Cabecalho from "@/components/transparencia/fms/Cabecalho";
import PanoramaPonto from "@/components/ponto/PanoramaPonto";
import ListaServidores from "@/components/ponto/ListaServidores";
import DetalheServidor from "@/components/ponto/DetalheServidor";
import { Anel, COR_PONTO, FAIXAS, baixarCsv, faixaDe, horas, mesCorrente, mesCurto, mesExtenso, nomeProprio, percentual } from "@/components/ponto/comum";

const ORDENS = {
  nome: ["Nome (A–Z)", (a, b) => nomeProprio(a.name).localeCompare(nomeProprio(b.name), "pt-BR")],
  mais: ["Mais horas registradas", (a, b) => (b.worked_hours || 0) - (a.worked_hours || 0)],
  menos: ["Menos horas registradas", (a, b) => (a.worked_hours || 0) - (b.worked_hours || 0)],
  percentual: ["Maior % da jornada", (a, b) => (percentual(b) ?? -1) - (percentual(a) ?? -1)],
  cargo: ["Cargo", (a, b) => (a.position || "").localeCompare(b.position || "", "pt-BR") || nomeProprio(a.name).localeCompare(nomeProprio(b.name), "pt-BR")],
};

const ler = (k, padrao) => { try { return localStorage.getItem(k) || padrao; } catch { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const semAcento = (t = "") => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function ComoLer() {
  const [aberto, setAberto] = useState(false);
  const passos = [
    [Target, "Horas previstas", "A jornada que o servidor deveria cumprir no mês, conforme o seu contrato e a sua escala."],
    [Fingerprint, "Horas registradas", "O tempo marcado no relógio de ponto: entrada, intervalo e saída de cada dia trabalhado."],
    [CalendarCheck, "Situação", "A apuração feita pelo próprio sistema de ponto. Toque no servidor para ver o dia a dia."],
  ];
  return (
    <section className="bg-white rounded-3xl border border-gray-100 shadow-sm">
      <button type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} className="w-full flex items-center gap-3 p-5 text-left">
        <span className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${COR_PONTO}14`, color: COR_PONTO }}><HelpCircle className="w-5 h-5" /></span>
        <span className="flex-1">
          <span className="block font-bold text-gray-900">Como ler esta página</span>
          <span className="block text-sm text-gray-500">Entenda em 30 segundos o que cada número quer dizer.</span>
        </span>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition ${aberto ? "rotate-180" : ""}`} />
      </button>
      {aberto && (
        <div className="grid md:grid-cols-3 gap-3 px-5 pb-5">
          {passos.map(([I, t, d], i) => (
            <div key={t} className="rounded-2xl bg-gray-50 p-4">
              <span className="flex items-center gap-2 text-sm font-bold text-gray-900"><span className="w-6 h-6 rounded-full text-white text-xs flex items-center justify-center" style={{ backgroundColor: COR_PONTO }}>{i + 1}</span><I className="w-4 h-4 text-teal-700" />{t}</span>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{d}</p>
            </div>
          ))}
          <p className="md:col-span-3 text-xs text-gray-500">A barra colorida compara as duas horas: <strong>cinza</strong> sem registro, <strong className="text-amber-600">laranja</strong> até 49%, <strong className="text-sky-600">azul</strong> de 50% a 89% e <strong className="text-emerald-600">verde</strong> 90% ou mais. Férias, licenças e plantões fora do relógio podem explicar diferenças.</p>
        </div>
      )}
    </section>
  );
}

export default function PontoEletronico() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState("");
  const [cargo, setCargo] = useState("");
  const [unidade, setUnidade] = useState("");
  const [faixa, setFaixa] = useState("");
  const [ordem, setOrdem] = useState("nome");
  const [visao, setVisao] = useState(() => ler("ponto-visao", "lista"));
  useEffect(() => gravar("ponto-visao", visao), [visao]);

  const competencia = params.get("competencia") || "";
  const muda = (k, v) => setParams((p) => { const n = new URLSearchParams(p); v ? n.set(k, v) : n.delete(k); return n; }, { replace: true });

  const { data, isLoading, error, isFetching } = useQuery({
    queryKey: ["ponto-servidores", competencia],
    queryFn: async () => (await base44.functions.invoke("buscarServidores", competencia ? { competencia } : {})).data,
    refetchInterval: 60000,
    placeholderData: (anterior) => anterior,
  });
  const { data: configuracoes = [] } = useQuery({ queryKey: ["configuracao-transparencia"], queryFn: () => base44.entities.ConfiguracaoTransparencia.list() });
  const config = configuracoes[0] || { titulo_principal: "Portal de Transparência", subtitulo: "Secretaria de Saúde de Moiporá - GO" };
  const irPara = (tab, extra = {}) => navigate(tab === "dashboard" ? "/" : `/?${new URLSearchParams({ tab, ...extra })}`);

  const todos = data?.servers || [];
  const compAtual = competencia || data?.targetCompetencia || "";
  const emAndamento = compAtual === mesCorrente();
  const unidades = data?.units || [];

  const filtrados = useMemo(() => {
    const q = semAcento(busca.trim());
    return todos
      .filter((s) => (!cargo || s.position === cargo) && (!unidade || s.unit_id === unidade) && (!faixa || faixaDe(s).id === faixa)
        && (!q || semAcento(`${s.name} ${s.position} ${s.unit_name}`).includes(q)))
      .sort(ORDENS[ordem][1]);
  }, [todos, busca, cargo, unidade, faixa, ordem]);

  const totRegistradas = todos.reduce((t, s) => t + (Number(s.worked_hours) || 0), 0);
  const totPrevistas = todos.reduce((t, s) => t + (Number(s.expected_hours) || 0), 0);
  const comRegistro = todos.filter((s) => Number(s.worked_hours) > 0).length;
  const pctGeral = totPrevistas ? (totRegistradas / totPrevistas) * 100 : null;
  const atualizado = data?.lastUpdate ? new Date(/Z|[+-]\d\d:?\d\d$/.test(data.lastUpdate) ? data.lastUpdate : `${data.lastUpdate}Z`) : null;

  const aberto = todos.find((s) => s.public_id === params.get("servidor"));
  const filtrosAtivos = [cargo && ["Cargo", cargo, () => setCargo("")], unidade && ["Unidade", unidades.find((u) => u.id === unidade)?.name, () => setUnidade("")],
    faixa && ["Faixa", FAIXAS.find((f) => f.id === faixa)?.curto, () => setFaixa("")], busca && ["Busca", busca, () => setBusca("")]].filter(Boolean);
  const limpar = () => { setCargo(""); setUnidade(""); setFaixa(""); setBusca(""); };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Acessibilidade />
      <PortalHeader config={config} onNavigate={irPara} />
      <main id="conteudo" className="flex-1">
        <Cabecalho cor={COR_PONTO} Icone={Fingerprint} onNavigate={irPara}
          trilha={[{ label: "Início", onClick: () => irPara("dashboard") }, { label: "Transparência", onClick: () => irPara("transparencia") }, { label: "Ponto Eletrônico" }]}
          eyebrow={<><span className="relative flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-emerald-300 animate-ping" /><span className="relative w-2 h-2 rounded-full bg-emerald-300" /></span>Ao vivo · atualiza a cada minuto</>}
          titulo="Ponto Eletrônico"
          desc="A jornada de cada servidor da saúde, com as horas previstas, as horas registradas no relógio de ponto e a folha de frequência dia a dia."
          lei="Lei 12.527/2011 · Acesso à Informação"
          lado={
            <div className="rounded-3xl border border-white/15 p-5 flex items-center gap-5" style={{ backgroundColor: "rgba(255,255,255,.1)" }}>
              <Anel valor={pctGeral} cor="#FCD34D" fundo="rgba(255,255,255,.18)" tamanho={112} espessura={11}>
                <span className="text-2xl font-bold leading-none">{isLoading ? "…" : pctGeral == null ? "—" : `${Math.round(pctGeral)}%`}</span>
                <span className="text-[10px] text-white/75 mt-1">das horas<br />previstas</span>
              </Anel>
              <div className="min-w-0 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">{mesExtenso(compAtual) || "Competência"}</p>
                <p className="text-sm"><strong className="text-xl tabular-nums">{horas(totRegistradas)}</strong><span className="text-white/75"> registradas</span></p>
                <p className="text-sm text-white/80"><strong className="text-white tabular-nums">{comRegistro}</strong> de <strong className="text-white tabular-nums">{todos.length}</strong> servidores com registro</p>
                {atualizado && <p className="text-[11px] text-white/70 flex items-center gap-1"><Clock className="w-3 h-3" />Atualizado {formatDistanceToNow(atualizado, { locale: ptBR, addSuffix: true })}</p>}
              </div>
            </div>
          } />

        <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-6">
          {/* Meses disponíveis */}
          <nav aria-label="Escolha o mês" className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 [scrollbar-width:thin]">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 shrink-0 mr-1">Mês</span>
            {(data?.competencias || []).map((c) => {
              const ativo = c === compAtual;
              return (
                <button key={c} type="button" onClick={() => muda("competencia", c === data?.targetCompetencia ? "" : c)} aria-pressed={ativo}
                  className={`shrink-0 h-10 px-4 rounded-full text-sm font-semibold border capitalize transition ${ativo ? "text-white border-transparent shadow-md" : "bg-white text-gray-700 border-gray-200 hover:border-teal-300"}`}
                  style={ativo ? { backgroundColor: COR_PONTO } : undefined}>
                  {mesCurto(c)}{c === data?.targetCompetencia && <span className={`ml-1.5 text-[10px] font-bold ${ativo ? "text-amber-200" : "text-teal-700"}`}>• atual</span>}
                </button>
              );
            })}
            {isFetching && !isLoading && <Loader2 className="w-4 h-4 animate-spin text-teal-700 shrink-0" aria-label="Atualizando" />}
          </nav>

          {error && <p className="flex items-start gap-2 p-4 rounded-2xl bg-red-50 border border-red-100 text-sm text-red-700"><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />Não foi possível consultar o ponto eletrônico agora. Tente novamente em alguns minutos.</p>}

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-gray-500 gap-3"><Loader2 className="w-8 h-8 animate-spin text-teal-700" />Consultando o relógio de ponto...</div>
          ) : todos.length > 0 && (
            <>
              {emAndamento && (
                <p className="flex items-start gap-2 p-4 rounded-2xl bg-amber-50 border border-amber-100 text-sm text-amber-900">
                  <Clock className="w-4 h-4 mt-0.5 shrink-0" />{mesExtenso(compAtual)} ainda está em andamento: as horas previstas são do mês inteiro, então os percentuais vão subir até o fim do mês.
                </p>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  [Users, "Servidores no ponto", todos.length, "todos os cadastrados no relógio"],
                  [Fingerprint, "Com registro no mês", comRegistro, `${todos.length - comRegistro} sem nenhuma batida`],
                  [Clock, "Horas registradas", horas(totRegistradas), `de ${horas(totPrevistas)} previstas`],
                  [CalendarCheck, "Dias trabalhados", todos.reduce((t, s) => t + (s.worked_days || 0), 0), "somando todos os servidores"],
                ].map(([I, r, v, d]) => (
                  <div key={r} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
                    <span className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${COR_PONTO}14`, color: COR_PONTO }}><I className="w-5 h-5" /></span>
                    <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-3 tabular-nums">{v}</p>
                    <p className="text-sm font-semibold text-gray-700">{r}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{d}</p>
                  </div>
                ))}
              </div>

              <ComoLer />
              <PanoramaPonto servidores={todos} faixa={faixa} onFaixa={setFaixa} cargo={cargo} onCargo={setCargo} />

              {/* Lista completa */}
              <section aria-labelledby="titulo-lista" className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 id="titulo-lista" className="text-xl font-bold text-gray-900">Todos os servidores</h2>
                    <p className="text-sm text-gray-500">{filtrados.length === todos.length ? `${todos.length} servidores em ${mesExtenso(compAtual)}` : `${filtrados.length} de ${todos.length} servidores`} · toque num nome para ver a folha de frequência</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1" role="group" aria-label="Forma de exibir">
                      {[["lista", LayoutList, "Lista"], ["cartoes", LayoutGrid, "Cartões"]].map(([v, I, r]) => (
                        <button key={v} type="button" onClick={() => setVisao(v)} aria-pressed={visao === v}
                          className={`h-8 px-3 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 ${visao === v ? "text-white" : "text-gray-600 hover:bg-gray-50"}`}
                          style={visao === v ? { backgroundColor: COR_PONTO } : undefined}><I className="w-4 h-4" />{r}</button>
                      ))}
                    </div>
                    <button type="button" onClick={() => baixarCsv(filtrados, compAtual)} className="h-10 px-3.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1.5">
                      <Download className="w-4 h-4" />Planilha
                    </button>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                    <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar pelo nome ou cargo do servidor..." aria-label="Buscar servidor"
                      className="w-full h-12 pl-10 pr-3 rounded-2xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-teal-100" />
                  </div>
                  <select value={cargo} onChange={(e) => setCargo(e.target.value)} aria-label="Cargo" className="h-12 rounded-2xl border border-gray-200 bg-white px-3 text-sm md:w-60">
                    <option value="">Todos os cargos</option>{(data?.cargos || []).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {unidades.length > 1 && (
                    <select value={unidade} onChange={(e) => setUnidade(e.target.value)} aria-label="Unidade" className="h-12 rounded-2xl border border-gray-200 bg-white px-3 text-sm md:w-56">
                      <option value="">Todas as unidades</option>{unidades.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  )}
                  <label className="relative md:w-56">
                    <ArrowUpDown className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" aria-hidden="true" />
                    <select value={ordem} onChange={(e) => setOrdem(e.target.value)} aria-label="Ordenar" className="w-full h-12 rounded-2xl border border-gray-200 bg-white pl-10 pr-3 text-sm">
                      {Object.entries(ORDENS).map(([k, [r]]) => <option key={k} value={k}>{r}</option>)}
                    </select>
                  </label>
                </div>

                {filtrosAtivos.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {filtrosAtivos.map(([r, v, tirar]) => (
                      <button key={r} type="button" onClick={tirar} className="inline-flex items-center gap-1.5 h-8 pl-3 pr-2 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold hover:bg-teal-100">
                        {r}: {v}<X className="w-3.5 h-3.5" /><span className="sr-only">Remover filtro</span>
                      </button>
                    ))}
                    <button type="button" onClick={limpar} className="text-xs font-semibold text-gray-500 hover:text-gray-800 hover:underline">Limpar tudo</button>
                  </div>
                )}

                {filtrados.length ? (
                  <ListaServidores servidores={filtrados} visao={visao} onAbrir={(s) => muda("servidor", s.public_id)} />
                ) : (
                  <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-10 text-center">
                    <Search className="w-8 h-8 text-gray-300 mx-auto" />
                    <p className="font-semibold text-gray-900 mt-3">Nenhum servidor com esses filtros</p>
                    <button type="button" onClick={limpar} className="text-sm font-semibold text-teal-700 hover:underline mt-1">Mostrar todos os servidores</button>
                  </div>
                )}
              </section>

              <p className="text-xs text-gray-500 text-center">
                Dados enviados pelo sistema de ponto eletrônico da Secretaria Municipal de Saúde{atualizado && ` · última atualização em ${atualizado.toLocaleString("pt-BR")}`}.
                Os horários de cada dia ficam no painel do servidor.
              </p>
            </>
          )}
          {!isLoading && !error && !todos.length && (
            <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-12 text-center text-gray-500">Nenhum servidor publicado para {mesExtenso(compAtual) || "este mês"}.</div>
          )}
        </div>
      </main>
      {aberto && <DetalheServidor key={`${aberto.public_id}-${compAtual}`} servidor={aberto} competencia={compAtual} onClose={() => muda("servidor", "")} />}
      <Footer config={config} />
    </div>
  );
}
