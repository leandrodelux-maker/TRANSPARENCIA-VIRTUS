import React, { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, getDaysInMonth } from "date-fns";
import { toast } from "sonner";
import { CODIGOS, pertenceCategoria } from "@/lib/codigosEscala";
import GradeCelula from "./GradeCelula";
import GradeLegenda from "./GradeLegenda";
import ExportarGradePDF from "./ExportarGradePDF";

const CATEGORIAS = { enfermeiro: "Enfermeiros", tecnico_enfermagem: "Técnicos de Enfermagem", medico: "Médicos" };
const SIGLAS = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function GradeEscalaMensal({ escalas, funcionarios, unidades, canEdit }) {
  const queryClient = useQueryClient();
  const [mesAno, setMesAno] = useState(format(new Date(), "yyyy-MM"));
  const [categoria, setCategoria] = useState("enfermeiro");
  const [unidadeId, setUnidadeId] = useState("");
  const unidadeAtual = unidadeId || unidades[0]?.id || "";

  const [ano, mes] = mesAno.split("-").map(Number);
  const dias = useMemo(() => Array.from({ length: getDaysInMonth(new Date(ano, mes - 1)) }, (_, i) => {
    const d = new Date(ano, mes - 1, i + 1);
    return { n: i + 1, chave: format(d, "yyyy-MM-dd"), dow: d.getDay() };
  }), [ano, mes]);

  const profissionais = funcionarios.filter(f => f.ativo !== false && pertenceCategoria(f, categoria));
  const mapa = useMemo(() => {
    const m = {};
    escalas.forEach(e => { if (e.data?.startsWith(mesAno)) m[`${e.funcionario_id}|${e.data}`] = e; });
    return m;
  }, [escalas, mesAno]);

  const escolher = async (func, dia, cod, existente) => {
    if (!cod) await base44.entities.EscalaSaude.delete(existente.id);
    else {
      const { label, desc, classe, ...horario } = CODIGOS[cod];
      const dados = { ...horario, funcionario_id: func.id, data: dia, categoria, unidade_id: existente?.unidade_id || unidadeAtual };
      if (!dados.unidade_id) return toast.error("Selecione uma unidade");
      if (existente) await base44.entities.EscalaSaude.update(existente.id, dados);
      else await base44.entities.EscalaSaude.create(dados);
    }
    queryClient.invalidateQueries({ queryKey: ["escalas-saude"] });
  };

  return (
    <div className="admin-card p-5 space-y-4">
      <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-3">
        {Object.entries(CATEGORIAS).map(([k, v]) => (
          <button key={k} onClick={() => setCategoria(k)}
            className={`px-4 h-11 rounded-lg text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-green-600 ${categoria === k ? "bg-institucional text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
            {v}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 items-end">
        <div className="ml-auto order-last">
          <ExportarGradePDF profissionais={profissionais} dias={dias} mapa={mapa} categoriaLabel={CATEGORIAS[categoria]} ano={ano} mes={mes} />
        </div>
        <div><label className="text-sm font-medium block mb-1">Mês</label><Input type="month" value={mesAno} onChange={e => setMesAno(e.target.value)} className="w-44" /></div>

        <div><label className="text-sm font-medium block mb-1">Unidade (novas escalas)</label>
          <Select value={unidadeAtual} onValueChange={setUnidadeId}><SelectTrigger className="w-64"><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>{unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}</SelectContent></Select></div>
      </div>
      <GradeLegenda />
      {canEdit && <p className="text-xs text-gray-500">Clique em um dia para marcar D, PN ou P.</p>}
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1 [&_td]:!p-0.5 [&_th]:!p-0.5">
          <thead><tr>
            <th className="text-left px-2 min-w-28 md:min-w-48 sticky left-0 z-10 bg-white text-xs md:text-sm">Profissional</th>
            {dias.map(d => <th key={d.n} className={`text-center text-[10px] md:text-xs w-7 md:w-9 rounded ${d.dow === 0 || d.dow === 6 ? "bg-gray-200" : ""}`}><div>{d.n}</div><div className="font-normal text-gray-400">{SIGLAS[d.dow]}</div></th>)}
          </tr></thead>
          <tbody>
            {profissionais.length === 0 && <tr><td className="p-4 text-sm text-gray-500" colSpan={dias.length + 1}>Nenhum profissional nesta categoria.</td></tr>}
            {profissionais.map(f => (
              <tr key={f.id}>
                <td className="px-2 sticky left-0 z-10 bg-white max-w-28 md:max-w-none"><div className="font-semibold text-xs md:text-sm text-gray-900 truncate md:whitespace-normal" title={f.nome_completo}>{f.nome_completo}</div><div className="hidden md:block text-xs text-gray-500">{f.cargo}{f.registro_profissional ? ` · ${f.registro_profissional}` : ""}</div></td>
                {dias.map(d => {
                  const e = mapa[`${f.id}|${d.chave}`];
                  return <td key={d.n}><GradeCelula escala={e} fimDeSemana={d.dow === 0 || d.dow === 6} canEdit={canEdit} onEscolher={cod => escolher(f, d.chave, cod, e)} /></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}