import React, { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, getDaysInMonth } from "date-fns";
import { toast } from "sonner";
import { Wand2, Loader2 } from "lucide-react";
import { JORNADAS, jornadaDe, CODIGOS_GERAL, codigoPadrao, SETORES_SAUDE } from "@/lib/jornadas";
import GradeTabela from "./GradeTabela";

const FILTROS = { todas: "Todas as jornadas", 40: "40 horas", 30: "30 horas", 20: "20 horas" };

export default function GradeDemaisFuncionarios({ funcionarios, canEdit }) {
  const qc = useQueryClient();
  const [mesAno, setMesAno] = useState(format(new Date(), "yyyy-MM"));
  const [horas, setHoras] = useState("todas");
  const [gerando, setGerando] = useState(false);
  const [ano, mes] = mesAno.split("-").map(Number);

  const { data: escalas = [] } = useQuery({
    queryKey: ["escalas-funcionario", mesAno],
    queryFn: () => base44.entities.EscalaFuncionario.filter({ data: { $gte: `${mesAno}-01`, $lte: `${mesAno}-31` } }, "data", 5000),
  });

  const dias = useMemo(() => Array.from({ length: getDaysInMonth(new Date(ano, mes - 1)) }, (_, i) => {
    const d = new Date(ano, mes - 1, i + 1);
    return { n: i + 1, chave: format(d, "yyyy-MM-dd"), dow: d.getDay() };
  }), [ano, mes]);

  const mapa = useMemo(() => Object.fromEntries(escalas.map(e => [`${e.funcionario_id}|${e.data}`, e])), [escalas]);
  const lista = funcionarios.filter(f => f.ativo !== false && !SETORES_SAUDE.includes(f.setor) && (horas === "todas" || JORNADAS[jornadaDe(f)].horas === Number(horas)));
  const grupos = Object.entries(JORNADAS).map(([k, v]) => ({ titulo: v.label, profissionais: lista.filter(f => jornadaDe(f) === k) })).filter(g => g.profissionais.length);

  const dadosDe = (f, dia, cod) => {
    const { label, desc, classe, ...horario } = CODIGOS_GERAL[cod];
    return { ...horario, codigo: cod, funcionario_id: f.id, data: dia, unidade_id: f.unidade_id };
  };
  const atualizar = () => qc.invalidateQueries({ queryKey: ["escalas-funcionario"] });

  const escolher = async (f, dia, cod, existente) => {
    if (!cod) await base44.entities.EscalaFuncionario.delete(existente.id);
    else if (existente) await base44.entities.EscalaFuncionario.update(existente.id, dadosDe(f, dia, cod));
    else await base44.entities.EscalaFuncionario.create(dadosDe(f, dia, cod));
    atualizar();
  };

  const gerar = async () => {
    setGerando(true);
    const novos = lista.flatMap(f => dias.filter(d => !mapa[`${f.id}|${d.chave}`]).map(d => [f, d, codigoPadrao(jornadaDe(f), d.dow)]).filter(x => x[2]).map(([f, d, c]) => dadosDe(f, d.chave, c)));
    if (novos.length) await base44.entities.EscalaFuncionario.bulkCreate(novos);
    setGerando(false);
    atualizar();
    toast.success(`${novos.length} dias preenchidos`);
  };

  return (
    <div className="admin-card p-5 space-y-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div><label className="text-sm font-medium block mb-1">Mês</label><Input type="month" value={mesAno} onChange={e => setMesAno(e.target.value)} className="w-44" /></div>
        <div><label className="text-sm font-medium block mb-1">Carga horária</label>
          <Select value={horas} onValueChange={setHoras}><SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(FILTROS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
        {canEdit && <Button onClick={gerar} disabled={gerando || !lista.length} className="ml-auto bg-green-600 hover:bg-green-700">
          {gerando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />} Preencher mês pela jornada
        </Button>}
      </div>
      <div className="flex flex-wrap gap-3 text-xs text-gray-600">
        {Object.entries(CODIGOS_GERAL).map(([k, c]) => <span key={k} className="flex items-center gap-1.5"><span className={`inline-flex w-8 h-6 items-center justify-center rounded border font-bold ${c.classe}`}>{k}</span>{c.label} ({c.desc})</span>)}
      </div>
      {canEdit && <p className="text-xs text-gray-500">"Preencher mês" marca os dias úteis conforme a jornada de cada funcionário (2 dias e meio = seg e ter integral + qua manhã) sem apagar o que já foi lançado. Clique em um dia para ajustar.</p>}
      {grupos.length === 0 && <p className="text-sm text-gray-500 py-6 text-center">Nenhum funcionário encontrado.</p>}
      {grupos.map(g => <GradeTabela key={g.titulo} {...g} dias={dias} mapa={mapa} canEdit={canEdit} onEscolher={escolher} codigos={CODIGOS_GERAL} />)}
    </div>
  );
}