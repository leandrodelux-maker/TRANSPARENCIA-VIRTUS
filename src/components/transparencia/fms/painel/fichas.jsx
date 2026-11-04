import React from "react";
import { CalendarClock, ExternalLink, FileText, MapPin, Navigation } from "lucide-react";
import { MESES_LONGOS, brl, brlCurto, dataBR, diasAte } from "@/lib/transparenciaFMS";
import { useRegistrosFMS } from "../comum";
import { Avatar, Barra, Etapas, ListaRelacionada, Remuneracao, Resumo, SeloSituacao, ValorClaro } from "./blocos";

// Ficha de cada conjunto: o cartão da lista, o cabeçalho do painel lateral e as abas do detalhe.
// ctx: { linhas (registros do ano), abrir(registro) }.

export const competencia = (iso) => (iso ? `${MESES_LONGOS[Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}` : "—");
const so = (s) => String(s || "").replace(/\D/g, "");
const mesmoFavorecido = (a, b) => (so(a.cpf_cnpj).length >= 11 && so(a.cpf_cnpj) === so(b.cpf_cnpj)) || (a.favorecido && a.favorecido === b.favorecido);
const pct = (a, b) => (b ? (a / b) * 100 : 0);
const pctTxt = (a, b) => (b ? `${pct(a, b).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%` : "—");
const Titulo = ({ children, grande }) => <h2 className={`${grande ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"} font-bold leading-tight break-words`}>{children}</h2>;
const Eyebrow = ({ children }) => <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-white/85 mb-2">{children}</p>;
const Topo = ({ esquerda, direita, cor }) => (
  <div className="flex items-start justify-between gap-2 mb-2">
    <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: cor }}>{esquerda}</span>{direita}
  </div>
);

function Documentos({ r, cor, rotulo }) {
  if (!r.arquivo_url && !r.link) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {r.arquivo_url && (
        <a href={r.arquivo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: cor }}>
          <FileText className="w-4 h-4" aria-hidden="true" />{r.arquivo_nome || rotulo}
        </a>
      )}
      {r.link && (
        <a href={r.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50">
          <ExternalLink className="w-4 h-4" aria-hidden="true" />Ver no portal oficial
        </a>
      )}
    </div>
  );
}

// ---------- Despesas ----------

export const situacaoDespesa = (r) => {
  const e = Number(r.valor_empenhado) || 0, l = Number(r.valor_liquidado) || 0, p = Number(r.valor_pago) || 0;
  if (e && p >= e) return "Pago";
  if (p > 0) return "Pago em parte";
  if (l > 0) return "Liquidado · a pagar";
  return "Empenhado";
};

function OutrosDoFavorecido({ r, ctx, cor, campo = "valor_pago", vazio }) {
  const outros = ctx.linhas.filter((x) => x.id !== r.id && mesmoFavorecido(x, r)).sort((a, b) => (b[campo] || 0) - (a[campo] || 0));
  const total = [r, ...outros].reduce((s, x) => s + (Number(x[campo]) || 0), 0);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-4 flex items-center justify-between gap-3" style={{ backgroundColor: `${cor}12` }}>
        <span className="text-sm text-gray-700"><strong className="text-gray-900">{r.favorecido}</strong> no exercício de {r.exercicio}</span>
        <span className="text-right"><span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">Total</span><span className="text-lg font-bold tabular-nums text-gray-900">{brl(total)}</span></span>
      </div>
      <ListaRelacionada cor={cor} vazio={vazio} aoAbrir={ctx.abrir}
        itens={outros.map((x) => ({ ...x, titulo: x.numero ? `Empenho nº ${x.numero} · ${dataBR(x.data)}` : dataBR(x.data), sub: x.descricao, valor: Number(x[campo]) || 0 }))} />
    </div>
  );
}

const despesa = {
  Cartao: ({ r, cor }) => {
    const e = Number(r.valor_empenhado) || 0, p = Number(r.valor_pago) || 0;
    return (
      <>
        <Topo cor={cor} esquerda={`Empenho nº ${r.numero || "—"} · ${dataBR(r.data)}`} direita={<SeloSituacao situacao={situacaoDespesa(r)} />} />
        <p className="font-bold text-gray-900 leading-snug line-clamp-2">{r.favorecido || "Favorecido não informado"}</p>
        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{r.descricao}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <span><span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">Empenhado</span><span className="font-bold tabular-nums text-gray-900">{brl(e)}</span></span>
          <span className="text-right"><span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">Pago</span><span className={`font-bold tabular-nums ${p > 0 ? "text-emerald-700" : "text-gray-400"}`}>{brl(p)}</span></span>
        </div>
        <span className="block mt-2"><Barra pct={pct(p, e)} cor={cor} /></span>
      </>
    );
  },
  cabecalho: ({ r }) => {
    const e = Number(r.valor_empenhado) || 0, l = Number(r.valor_liquidado) || 0, p = Number(r.valor_pago) || 0;
    return (
      <>
        <Eyebrow>Empenho nº {r.numero || "—"} <SeloSituacao situacao={situacaoDespesa(r)} claro /></Eyebrow>
        <Titulo grande>{r.favorecido}</Titulo>
        {r.cpf_cnpj && <p className="text-sm text-white/80 mt-1">CPF/CNPJ {r.cpf_cnpj}</p>}
        {r.descricao && <p className="text-sm text-white/85 mt-3 leading-relaxed line-clamp-4">{r.descricao}</p>}
        <div className="grid grid-cols-3 gap-2 mt-5">
          <ValorClaro rotulo="Empenhado" valor={brl(e)} />
          <ValorClaro rotulo="Liquidado" valor={brl(l)} sub={pctTxt(l, e)} />
          <ValorClaro rotulo="Pago" valor={brl(p)} sub={pctTxt(p, e)} />
        </div>
        <div className="mt-6">
          <Etapas claro etapas={[
            { rotulo: "Empenho", data: r.data, feita: true },
            { rotulo: "Liquidação", feita: l > 0, texto: l > 0 ? brlCurto(l) : "pendente" },
            { rotulo: "Pagamento", feita: p > 0, texto: p > 0 ? brlCurto(p) : "pendente" },
          ]} />
        </div>
      </>
    );
  },
  abas: ({ r, ctx, cor }) => [
    { id: "resumo", rotulo: "Resumo", conteudo: <Resumo campos={[
      ["Nº do empenho", r.numero], ["Data", dataBR(r.data)], ["Favorecido", r.favorecido], ["CPF/CNPJ", r.cpf_cnpj],
      ["Processo", r.processo], ["Situação", situacaoDespesa(r)], ["Elemento de despesa", r.categoria, true], ["Fonte de recurso", r.fonte_recurso, true],
      ["Classificação", r.observacao, true], ["Descrição", r.descricao, true],
    ]} /> },
    { id: "favorecido", rotulo: "Mais deste favorecido", contagem: ctx.linhas.filter((x) => x.id !== r.id && mesmoFavorecido(x, r)).length,
      conteudo: <OutrosDoFavorecido r={r} ctx={ctx} cor={cor} vazio="É o único empenho deste favorecido no exercício." /> },
  ],
};

// ---------- Receitas ----------

const mesesDaReceita = (r, linhas) => linhas.filter((x) => x.categoria === r.categoria && x.descricao === r.descricao);
const previstoDa = (r, linhas) => mesesDaReceita(r, linhas).reduce((v, x) => (x.valor_previsto != null ? Number(x.valor_previsto) : v), r.valor_previsto ?? null);

const receita = {
  Cartao: ({ r, cor, ctx }) => {
    const ano = mesesDaReceita(r, ctx.linhas).reduce((s, x) => s + (Number(x.valor_realizado) || 0), 0);
    const prev = previstoDa(r, ctx.linhas);
    return (
      <>
        <Topo cor={cor} esquerda={competencia(r.data)} direita={r.fonte_recurso && <span className="text-[11px] font-semibold text-gray-500 line-clamp-1 max-w-[50%] text-right">{r.fonte_recurso.replace(/^[\d.]+\s*-\s*/, "")}</span>} />
        <p className="font-bold text-gray-900 leading-snug line-clamp-2">{r.descricao}</p>
        <p className="text-xs text-gray-500 mt-0.5">{r.categoria}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <span><span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">No mês</span><span className="font-bold tabular-nums text-emerald-700">{brl(r.valor_realizado)}</span></span>
          <span className="text-right"><span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">No ano</span><span className="font-bold tabular-nums text-gray-900">{brl(ano)}</span></span>
        </div>
        {prev ? <span className="block mt-2"><Barra pct={pct(ano, prev)} cor={cor} /></span> : null}
      </>
    );
  },
  cabecalho: ({ r, ctx }) => {
    const meses = mesesDaReceita(r, ctx.linhas);
    const ano = meses.reduce((s, x) => s + (Number(x.valor_realizado) || 0), 0);
    const prev = previstoDa(r, ctx.linhas);
    return (
      <>
        <Eyebrow>{r.fonte_recurso && <SeloSituacao situacao={r.fonte_recurso.replace(/^[\d.]+\s*-\s*/, "")} claro />}</Eyebrow>
        <Titulo grande>{r.descricao}</Titulo>
        <p className="text-sm text-white/80 mt-1">{r.categoria}</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-5">
          <ValorClaro rotulo="Previsto no ano" valor={prev != null ? brl(prev) : "—"} />
          <ValorClaro rotulo="Arrecadado no ano" valor={brl(ano)} />
          <ValorClaro rotulo={`Em ${MESES_LONGOS[Number(r.data?.slice(5, 7)) - 1] || "mês"}`} valor={brl(r.valor_realizado)} />
          <ValorClaro rotulo="Da previsão" valor={pctTxt(ano, prev)} />
        </div>
      </>
    );
  },
  abas: ({ r, ctx, cor }) => {
    const meses = mesesDaReceita(r, ctx.linhas).slice().sort((a, b) => String(a.data).localeCompare(String(b.data)));
    const max = Math.max(...meses.map((m) => Number(m.valor_realizado) || 0), 1);
    return [
      { id: "resumo", rotulo: "Resumo", conteudo: <Resumo campos={[
        ["Natureza da receita", `${r.categoria} - ${r.descricao}`, true], ["Origem dos recursos", r.fonte_recurso, true],
        ["Mês de referência", competencia(r.data)], ["Arrecadado no mês", brl(r.valor_realizado)],
        ["Previsto no ano", previstoDa(r, ctx.linhas) != null ? brl(previstoDa(r, ctx.linhas)) : null], ["Exercício", String(r.exercicio)],
      ]} /> },
      { id: "meses", rotulo: "Mês a mês", contagem: meses.length, conteudo: (
        <ul className="space-y-2.5">
          {meses.map((m) => (
            <li key={m.id} className={`rounded-xl px-3 py-2 ${m.id === r.id ? "bg-gray-50 ring-1 ring-gray-200" : ""}`}>
              <div className="flex justify-between text-sm"><span className="text-gray-700">{competencia(m.data)}</span><span className="font-semibold tabular-nums text-gray-900">{brl(m.valor_realizado)}</span></div>
              <span className="block mt-1.5"><Barra pct={((Number(m.valor_realizado) || 0) / max) * 100} cor={cor} /></span>
            </li>
          ))}
        </ul>
      ) },
    ];
  },
};

// ---------- Contratos ----------

const vigencia = (r) => {
  if (!r.data_inicio || !r.data_fim) return null;
  const ini = new Date(`${r.data_inicio}T00:00:00`), fim = new Date(`${r.data_fim}T00:00:00`);
  const total = Math.max(1, (fim - ini) / 86400000);
  const restam = diasAte(r.data_fim);
  return { pct: Math.min(100, Math.max(0, ((total - restam) / total) * 100)), restam };
};
const textoPrazo = (v) => (!v ? null : v.restam < 0 ? "vigência encerrada" : v.restam === 0 ? "termina hoje" : `termina em ${v.restam} dias`);

function EmpenhosDoContratado({ r, cor }) {
  const { data: despesas = [], isLoading } = useRegistrosFMS("despesa", r.exercicio);
  if (isLoading) return <p className="text-sm text-gray-500 py-6 text-center">Buscando os empenhos…</p>;
  const lista = despesas.filter((d) => mesmoFavorecido(d, r)).sort((a, b) => String(b.data).localeCompare(String(a.data)));
  const pago = lista.reduce((s, d) => s + (Number(d.valor_pago) || 0), 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl p-4" style={{ backgroundColor: `${cor}12` }}><p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">Pago ao contratado em {r.exercicio}</p><p className="text-lg font-bold tabular-nums text-gray-900">{brl(pago)}</p></div>
        <div className="rounded-2xl p-4 bg-gray-50"><p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">Do valor do contrato</p><p className="text-lg font-bold tabular-nums text-gray-900">{pctTxt(pago, Number(r.valor) || 0)}</p></div>
      </div>
      <ListaRelacionada cor={cor} vazio="Nenhum empenho do FMS para este contratado no exercício."
        itens={lista.map((d) => ({ ...d, titulo: `Empenho nº ${d.numero || "—"} · ${dataBR(d.data)}`, sub: d.descricao, valor: Number(d.valor_pago) || 0 }))} />
      <p className="text-xs text-gray-500">Empenhos do mesmo CPF/CNPJ no exercício de {r.exercicio}. Pagamentos de outros contratos com a mesma empresa também aparecem aqui.</p>
    </div>
  );
}

const contrato = {
  Cartao: ({ r, cor }) => {
    const v = vigencia(r);
    return (
      <>
        <Topo cor={cor} esquerda={`Contrato nº ${r.numero || "—"}`} direita={<SeloSituacao situacao={r.situacao} />} />
        <p className="font-bold text-gray-900 leading-snug line-clamp-2">{r.favorecido || "Contratado não informado"}</p>
        <p className="text-sm text-gray-600 mt-1 line-clamp-3">{r.descricao}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <span><span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">Valor</span><span className="font-bold tabular-nums text-gray-900">{brl(r.valor)}</span></span>
          {v && <span className={`text-xs font-semibold ${v.restam < 0 ? "text-gray-400" : v.restam <= 60 ? "text-amber-700" : "text-gray-600"}`}>{textoPrazo(v)}</span>}
        </div>
        {v && <span className="block mt-2"><Barra pct={v.pct} cor={cor} /></span>}
      </>
    );
  },
  cabecalho: ({ r }) => {
    const v = vigencia(r);
    return (
      <>
        <Eyebrow>Contrato nº {r.numero || "—"} <SeloSituacao situacao={r.situacao} claro /></Eyebrow>
        <Titulo grande>{r.favorecido}</Titulo>
        {r.cpf_cnpj && <p className="text-sm text-white/80 mt-1">CNPJ/CPF {r.cpf_cnpj}</p>}
        {r.descricao && <p className="text-sm text-white/85 mt-3 leading-relaxed line-clamp-4">{r.descricao}</p>}
        <div className="grid grid-cols-2 gap-2 mt-5">
          <ValorClaro rotulo="Valor do contrato" valor={brl(r.valor)} />
          <ValorClaro rotulo="Vigência" valor={r.data_inicio ? `${dataBR(r.data_inicio)} a ${dataBR(r.data_fim)}` : "—"} sub={textoPrazo(v)} />
        </div>
        {v && <span className="block mt-3"><Barra pct={v.pct} claro /></span>}
        <div className="mt-6">
          <Etapas claro etapas={[{ rotulo: "Assinatura", data: r.data }, { rotulo: "Início", data: r.data_inicio }, { rotulo: "Fim da vigência", data: r.data_fim }]} />
        </div>
      </>
    );
  },
  abas: ({ r, cor }) => [
    { id: "resumo", rotulo: "Resumo", conteudo: <>
      <Resumo campos={[
        ["Nº do contrato", r.numero], ["Situação", r.situacao], ["Contratado", r.favorecido], ["CNPJ/CPF", r.cpf_cnpj],
        ["Valor", brl(r.valor)], ["Assinatura", dataBR(r.data)], ["Início da vigência", dataBR(r.data_inicio)], ["Fim da vigência", dataBR(r.data_fim)],
        ["Processo", r.processo], ["Tipo e fiscal", r.observacao, true], ["Objeto", r.descricao, true],
      ]} />
      <Documentos r={r} cor={cor} rotulo="Contrato (PDF)" />
    </> },
    { id: "empenhos", rotulo: "Empenhos e pagamentos", conteudo: <EmpenhosDoContratado r={r} cor={cor} /> },
  ],
};

// ---------- Licitações e avisos ----------

function EtapasLicitacao({ r }) {
  const { data: avisos = [] } = useRegistrosFMS("aviso_licitacao", r.exercicio);
  const aviso = avisos.find((a) => a.numero === r.numero && a.modalidade === r.modalidade);
  const concluida = /homolog|adjudic|conclu/i.test(r.situacao || "");
  return (
    <Etapas claro etapas={[
      { rotulo: "Publicação", data: aviso?.data },
      { rotulo: "Sessão pública", data: r.data || aviso?.data_inicio },
      { rotulo: "Resultado", feita: concluida, texto: concluida ? r.situacao : /desert|fracass|revog|anul/i.test(r.situacao || "") ? r.situacao : "aguardando" },
    ]} />
  );
}

const licitacao = {
  Cartao: ({ r, cor }) => (
    <>
      <Topo cor={cor} esquerda={r.modalidade || "Licitação"} direita={<SeloSituacao situacao={r.situacao} />} />
      <p className="text-xl font-bold text-gray-900">Nº {r.numero || "—"}</p>
      <p className="text-sm text-gray-600 mt-1 line-clamp-3">{r.descricao}</p>
      <div className="mt-4 flex items-end justify-between gap-3">
        <span><span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">Valor estimado</span><span className="font-bold tabular-nums text-gray-900">{brl(r.valor)}</span></span>
        <span className="text-xs text-gray-500 flex items-center gap-1"><CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />{dataBR(r.data)}</span>
      </div>
    </>
  ),
  cabecalho: ({ r }) => (
    <>
      <Eyebrow>{r.modalidade} <SeloSituacao situacao={r.situacao} claro /></Eyebrow>
      <Titulo grande>Nº {r.numero}</Titulo>
      {r.descricao && <p className="text-sm text-white/85 mt-3 leading-relaxed line-clamp-4">{r.descricao}</p>}
      <div className="grid grid-cols-2 gap-2 mt-5">
        <ValorClaro rotulo="Valor estimado" valor={brl(r.valor)} />
        <ValorClaro rotulo="Vencedor" valor={r.favorecido || "—"} />
      </div>
      <div className="mt-6"><EtapasLicitacao r={r} /></div>
    </>
  ),
  abas: ({ r, cor }) => [
    { id: "resumo", rotulo: "Resumo", conteudo: <>
      <Resumo campos={[
        ["Número/ano", r.numero], ["Modalidade", r.modalidade], ["Situação", r.situacao], ["Abertura", dataBR(r.data)],
        ["Valor estimado", brl(r.valor)], ["Vencedor", r.favorecido], ["Processo", r.processo], ["Objeto", r.descricao, true], ["Observação", r.observacao, true],
      ]} />
      <Documentos r={r} cor={cor} rotulo="Edital / Ata (PDF)" />
    </> },
  ],
};

const aviso_licitacao = {
  Cartao: ({ r, cor }) => {
    const d = diasAte(r.data_inicio);
    return (
      <>
        <Topo cor={cor} esquerda={r.modalidade || "Licitação"} direita={d != null && d >= 0
          ? <span className="shrink-0 rounded-xl px-2.5 py-1 text-white text-center" style={{ backgroundColor: cor }}><span className="block text-base font-bold leading-none">{d === 0 ? "Hoje" : d}</span>{d > 0 && <span className="block text-[9px] uppercase tracking-wide">{d === 1 ? "dia" : "dias"}</span>}</span>
          : <SeloSituacao situacao={r.situacao} />} />
        <p className="text-xl font-bold text-gray-900">Nº {r.numero || "—"}</p>
        <p className="text-sm text-gray-600 mt-1 line-clamp-3">{r.descricao}</p>
        <p className="mt-4 text-xs text-gray-500 flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />Sessão pública em <strong className="text-gray-800">{dataBR(r.data_inicio)}</strong></p>
      </>
    );
  },
  cabecalho: ({ r }) => {
    const d = diasAte(r.data_inicio);
    return (
      <>
        <Eyebrow>{r.modalidade} <SeloSituacao situacao={r.situacao} claro /></Eyebrow>
        <Titulo grande>Nº {r.numero}</Titulo>
        {r.descricao && <p className="text-sm text-white/85 mt-3 leading-relaxed line-clamp-4">{r.descricao}</p>}
        <div className="grid grid-cols-2 gap-2 mt-5">
          <ValorClaro rotulo="Valor estimado" valor={brl(r.valor)} />
          <ValorClaro rotulo="Sessão pública" valor={dataBR(r.data_inicio)} sub={d == null ? null : d > 0 ? `em ${d} dias` : d === 0 ? "hoje" : "já realizada"} />
        </div>
        <div className="mt-6"><Etapas claro etapas={[{ rotulo: "Publicação", data: r.data }, { rotulo: "Sessão pública", data: r.data_inicio }]} /></div>
      </>
    );
  },
  abas: ({ r, cor }) => [
    { id: "resumo", rotulo: "Resumo", conteudo: <>
      <Resumo campos={[
        ["Número/ano", r.numero], ["Modalidade", r.modalidade], ["Situação", r.situacao], ["Publicação", dataBR(r.data)],
        ["Sessão pública", dataBR(r.data_inicio)], ["Valor estimado", brl(r.valor)], ["Processo", r.processo], ["Objeto", r.descricao, true],
      ]} />
      <Documentos r={r} cor={cor} rotulo="Edital (PDF)" />
    </> },
  ],
};

// ---------- Folha de pagamento ----------

const funcional = (r) => [r.cargo, r.vinculo, r.lotacao].filter(Boolean).join(" · ");
const matricula = (r) => r.observacao?.match(/Matrícula\s*(\S+)/i)?.[1];

function Contracheque({ r, ctx, cor }) {
  const linhas = ctx.linhas.filter((x) => x.favorecido === r.favorecido && x.data === r.data);
  const soma = (k) => linhas.reduce((s, x) => s + (Number(x[k]) || 0), 0);
  return (
    <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
        <p className="font-semibold text-gray-900">Lançamentos de {competencia(r.data)}</p>
        <span className="text-xs text-gray-500">{linhas.length} {linhas.length === 1 ? "lançamento" : "lançamentos"}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-[11px] uppercase tracking-wide text-gray-500"><th className="px-4 py-2 text-left">Tipo</th><th className="px-4 py-2 text-right text-emerald-700">Proventos</th><th className="px-4 py-2 text-right text-red-600">Descontos</th><th className="px-4 py-2 text-right text-blue-700">Líquido</th></tr></thead>
          <tbody>{linhas.map((x) => (
            <tr key={x.id} className="border-t border-gray-100">
              <td className="px-4 py-2.5">{x.tipo_folha || "Vencimentos"}</td>
              <td className="px-4 py-2.5 text-right tabular-nums text-emerald-700">{brl(x.valor_bruto)}</td>
              <td className="px-4 py-2.5 text-right tabular-nums text-red-600">− {brl(x.valor_descontos)}</td>
              <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{brl(x.valor_liquido)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-gray-100"><Remuneracao compacto bruto={soma("valor_bruto")} descontos={soma("valor_descontos")} liquido={soma("valor_liquido")} cor={cor} /></div>
    </div>
  );
}

function RemuneracaoAno({ r, ctx, cor }) {
  const porMes = new Map();
  ctx.linhas.filter((x) => x.favorecido === r.favorecido).forEach((x) => {
    const m = porMes.get(x.data) || { data: x.data, bruto: 0, liquido: 0, tipos: [] };
    m.bruto += Number(x.valor_bruto) || 0; m.liquido += Number(x.valor_liquido) || 0; m.tipos.push(x.tipo_folha);
    porMes.set(x.data, m);
  });
  const meses = [...porMes.values()].sort((a, b) => String(b.data).localeCompare(String(a.data)));
  const max = Math.max(...meses.map((m) => m.bruto), 1);
  const total = meses.reduce((s, m) => s + m.liquido, 0);
  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-4 flex items-center justify-between" style={{ backgroundColor: `${cor}12` }}>
        <span className="text-sm text-gray-700">Líquido recebido em {r.exercicio}</span>
        <span className="text-lg font-bold tabular-nums text-gray-900">{brl(total)}</span>
      </div>
      <ul className="space-y-2">
        {meses.map((m) => (
          <li key={m.data} className={`rounded-xl px-3 py-2 ${m.data === r.data ? "bg-gray-50 ring-1 ring-gray-200" : ""}`}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-gray-700">{competencia(m.data)}{m.tipos.some((t) => /f[eé]rias|13/i.test(t || "")) && <span className="ml-2 text-[11px] font-semibold text-amber-700">{m.tipos.filter((t) => /f[eé]rias|13/i.test(t || "")).join(", ")}</span>}</span>
              <span className="font-semibold tabular-nums text-gray-900">{brl(m.liquido)}</span>
            </div>
            <span className="flex h-1.5 mt-1.5 rounded-full overflow-hidden bg-gray-100">
              <span className="h-full bg-blue-600" style={{ width: `${(m.liquido / max) * 100}%` }} />
              <span className="h-full bg-red-400" style={{ width: `${((m.bruto - m.liquido) / max) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const folha = {
  layout: "lista",
  Cartao: ({ r, cor }) => (
    <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
      <div className="flex items-center gap-3 min-w-0 md:w-[38%]">
        <Avatar nome={r.favorecido} cor={cor} />
        <div className="min-w-0">
          <p className="font-bold text-gray-900 text-sm uppercase line-clamp-1">{r.favorecido}</p>
          <p className="text-xs text-gray-500 line-clamp-1">{[r.cargo, r.vinculo, matricula(r) && `mat. ${matricula(r)}`].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <div className="flex-1 min-w-0"><Remuneracao compacto bruto={r.valor_bruto} descontos={r.valor_descontos} liquido={r.valor_liquido} /></div>
      <SeloSituacao situacao={r.tipo_folha || "Vencimentos"} />
    </div>
  ),
  cabecalho: ({ r }) => (
    <>
      <div className="flex items-center gap-4">
        <Avatar nome={r.favorecido} claro grande />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white/85">Folha de {competencia(r.data).toLowerCase()}{matricula(r) ? ` · matrícula ${matricula(r)}` : ""}</p>
          <Titulo>{r.favorecido}</Titulo>
          <p className="text-sm text-white/80">{funcional(r)}</p>
        </div>
      </div>
      <div className="mt-5 rounded-2xl bg-white text-gray-900 p-4 md:p-5 shadow-lg">
        <Remuneracao bruto={r.valor_bruto} descontos={r.valor_descontos} liquido={r.valor_liquido} />
        <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-3"><span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-600" />líquido</span><span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" />descontos</span></span>
          <SeloSituacao situacao={r.tipo_folha || "Vencimentos"} />
        </div>
      </div>
    </>
  ),
  abas: ({ r, ctx, cor }) => [
    { id: "contracheque", rotulo: `Contracheque de ${MESES_LONGOS[Number(r.data?.slice(5, 7)) - 1]?.toLowerCase() || ""}`, conteudo: <Contracheque r={r} ctx={ctx} cor={cor} /> },
    { id: "ano", rotulo: "Remuneração no ano", contagem: new Set(ctx.linhas.filter((x) => x.favorecido === r.favorecido).map((x) => x.data)).size, conteudo: <RemuneracaoAno r={r} ctx={ctx} cor={cor} /> },
    { id: "funcional", rotulo: "Dados funcionais", conteudo: <Resumo campos={[
      ["Nome", r.favorecido], ["Matrícula", matricula(r)], ["Cargo / função", r.cargo], ["Vínculo", r.vinculo], ["Lotação", r.lotacao, true],
      ["Admissão", r.observacao?.match(/admissão em\s*([\d/]+)/i)?.[1]], ["Carga horária", r.observacao?.match(/(\d+)h semanais/i)?.[0]], ["CPF", r.cpf_cnpj],
    ]} /> },
  ],
};

// ---------- Diárias ----------

const ORIGEM = "Moiporá-GO";
const diaria = {
  Cartao: ({ r, cor }) => (
    <>
      <Topo cor={cor} esquerda={dataBR(r.data)} direita={<span className="font-bold tabular-nums text-gray-900">{brl(r.valor)}</span>} />
      <p className="font-bold text-gray-900 leading-snug line-clamp-1">{r.favorecido}</p>
      {r.cargo && <p className="text-xs text-gray-500">{r.cargo}</p>}
      <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
        <MapPin className="w-4 h-4 text-gray-400" aria-hidden="true" />{ORIGEM}
        <span className="flex-1 border-t-2 border-dashed border-gray-200 mx-1" aria-hidden="true" />
        <Navigation className="w-4 h-4 rotate-90" style={{ color: cor }} aria-hidden="true" />{r.destino || "—"}
      </p>
      <p className="text-sm text-gray-600 mt-3 line-clamp-2">{r.descricao}</p>
    </>
  ),
  cabecalho: ({ r }) => (
    <>
      <Eyebrow>Diária{r.numero ? ` · liquidação ${r.numero}` : ""}</Eyebrow>
      <Titulo grande>{r.favorecido}</Titulo>
      {r.cargo && <p className="text-sm text-white/80 mt-1">{r.cargo}</p>}
      <div className="mt-5 flex items-center gap-3 rounded-2xl px-4 py-4 border border-white/15" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
        <span className="text-center"><MapPin className="w-5 h-5 mx-auto" aria-hidden="true" /><span className="block text-sm font-bold mt-1">{ORIGEM}</span><span className="block text-[11px] text-white/75">saída {dataBR(r.data)}</span></span>
        <span className="flex-1 border-t-2 border-dashed border-white/40" aria-hidden="true" />
        <Navigation className="w-5 h-5 rotate-90" aria-hidden="true" />
        <span className="flex-1 border-t-2 border-dashed border-white/40" aria-hidden="true" />
        <span className="text-center"><MapPin className="w-5 h-5 mx-auto" aria-hidden="true" /><span className="block text-sm font-bold mt-1">{r.destino || "—"}</span><span className="block text-[11px] text-white/75">chegada {dataBR(r.data_fim)}</span></span>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <ValorClaro rotulo="Valor" valor={brl(r.valor)} sub={r.observacao} />
        <ValorClaro rotulo="Período" valor={r.data_fim && r.data_fim !== r.data ? `${dataBR(r.data)} a ${dataBR(r.data_fim)}` : dataBR(r.data)} />
      </div>
    </>
  ),
  abas: ({ r, ctx, cor }) => [
    { id: "resumo", rotulo: "Resumo", conteudo: <Resumo campos={[
      ["Servidor", r.favorecido], ["Cargo", r.cargo], ["Destino", r.destino], ["Valor", brl(r.valor)],
      ["Saída", dataBR(r.data)], ["Chegada", dataBR(r.data_fim)], ["Quantidade", r.observacao], ["Liquidação", r.numero], ["Motivo do afastamento", r.descricao, true],
    ]} /> },
    { id: "outras", rotulo: "Outras diárias do servidor", contagem: ctx.linhas.filter((x) => x.id !== r.id && x.favorecido === r.favorecido).length,
      conteudo: <ListaRelacionada cor={cor} vazio="É a única diária deste servidor no exercício." aoAbrir={ctx.abrir}
        itens={ctx.linhas.filter((x) => x.id !== r.id && x.favorecido === r.favorecido).map((x) => ({ ...x, titulo: `${x.destino || "—"} · ${dataBR(x.data)}`, sub: x.descricao, valor: Number(x.valor) || 0 }))} /> },
  ],
};

export const FICHAS = { despesa, receita, contrato, licitacao, aviso_licitacao, folha, diaria };
