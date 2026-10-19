import React, { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, getDaysInMonth } from "date-fns";
import { toast } from "sonner";
import { CODIGOS, pertenceCategoria } from "@/lib/codigosEscala";
import GradeTabela from "./GradeTabela";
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

  const mapa = useMemo(() => {
    const m = {};
    escalas.forEach(e => { if (e.data?.startsWith(mesAno) && e.unidade_id === unidadeAtual) m[`${e.funcionario_id}|${e.data}`] = e; });
    return m;
  }, [escalas, mesAno, unidadeAtual]);
  const comEscala = new Set(Object.values(mapa).map(e => e.funcionario_id));
  const plantonistas = new Set(Object.values(mapa).filter(e => e.turno !== "manha_tarde").map(e => e.funcionario_id));
  const profissionais = funcionarios.filter(f => f.ativo !== false && pertenceCategoria(f, categoria) && (f.unidade_id === unidadeAtual || comEscala.has(f.id)));
  const grupos = [
    { titulo: "Diurno", profissionais: profissionais.filter(f => !plantonistas.has(f.id)) },
    { titulo: "Plantão", profissionais: profissionais.filter(f => plantonistas.has(f.id)) },
  ];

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
          <ExportarGradePDF grupos={grupos} unidadeNome={unidades.find(u => u.id === unidadeAtual)?.nome} dias={dias} mapa={mapa} categoriaLabel={CATEGORIAS[categoria]} ano={ano} mes={mes} />
        </div>
        <div><label className="text-sm font-medium block mb-1">Mês</label><Input type="month" value={mesAno} onChange={e => setMesAno(e.target.value)} className="w-44" /></div>

        <div><label className="text-sm font-medium block mb-1">Unidade</label>
          <Select value={unidadeAtual} onValueChange={setUnidadeId}><SelectTrigger className="w-64"><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>{unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}</SelectContent></Select></div>
      </div>
      <GradeLegenda />
      {canEdit && <p className="text-xs text-gray-500">Clique em um dia para marcar D, PN ou P.</p>}
      {grupos.map(g => <GradeTabela key={g.titulo} {...g} dias={dias} mapa={mapa} canEdit={canEdit} onEscolher={escolher} />)}
    </div>
  );
}