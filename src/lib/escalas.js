import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export const TURNOS = {
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
  plantao_12h: "Plantão 12h",
  plantao_24h: "Plantão 24h",
};

export const CATEGORIAS = {
  medico: "Médico(a)",
  enfermeiro: "Enfermeiro(a)",
  tecnico_enfermagem: "Téc. de Enfermagem",
  motorista: "Motorista",
  guarda: "Guarda",
};

export const CATEGORIA_CORES = {
  medico: "bg-blue-50 text-blue-800 border-blue-100",
  enfermeiro: "bg-cyan-50 text-cyan-800 border-cyan-100",
  tecnico_enfermagem: "bg-teal-50 text-teal-800 border-teal-100",
  motorista: "bg-amber-50 text-amber-800 border-amber-100",
  guarda: "bg-slate-100 text-slate-700 border-slate-200",
};

export const viraDia = (e) => !!(e.hora_entrada && e.hora_saida && e.hora_saida <= e.hora_entrada);

export function useEscalasPeriodo(inicio, fim) {
  const range = { data: { $gte: inicio, $lte: fim } };
  const saude = useQuery({
    queryKey: ["escalas-periodo-saude", inicio, fim],
    queryFn: () => base44.entities.EscalaSaude.filter(range, "data", 2000),
  });
  const mot = useQuery({
    queryKey: ["escalas-periodo-motorista", inicio, fim],
    queryFn: () => base44.entities.EscalaMotoristaGuarda.filter(range, "data", 2000),
  });
  const func = useQuery({ queryKey: ["funcionarios"], queryFn: () => base44.entities.Funcionario.list() });
  const unid = useQuery({ queryKey: ["unidades"], queryFn: () => base44.entities.UnidadeSaude.list() });

  const unidades = unid.data || [];
  const escalas = useMemo(() => {
    const fMap = new Map((func.data || []).map((f) => [f.id, f]));
    const uMap = new Map(unidades.map((u) => [u.id, u.nome]));
    return [...(saude.data || []).map((e) => ({ ...e, tipo_escala: "saude" })), ...(mot.data || []).map((e) => ({ ...e, tipo_escala: "apoio" }))]
      .map((e) => {
        const f = fMap.get(e.funcionario_id);
        const cat = e.categoria || e.tipo || "";
        return {
          ...e,
          categoria_key: cat,
          funcao: CATEGORIAS[cat] || cat || "—",
          funcionario_nome: f?.nome_completo || "Profissional não identificado",
          registro_profissional: f?.registro_profissional || "",
          unidade_nome: uMap.get(e.unidade_id) || "Unidade não informada",
        };
      })
      .sort((a, b) => a.data.localeCompare(b.data) || (a.hora_entrada || "").localeCompare(b.hora_entrada || ""));
  }, [saude.data, mot.data, func.data, unidades]);

  return {
    escalas,
    unidades,
    isLoading: saude.isLoading || mot.isLoading,
    isError: saude.isError || mot.isError,
  };
}

export function filtrarEscalas(escalas, f) {
  const q = (f.q || "").trim().toLowerCase();
  return escalas.filter((e) =>
    (f.unidade === "todas" || e.unidade_id === f.unidade) &&
    (f.categoria === "todas" || e.categoria_key === f.categoria) &&
    (f.turno === "todos" || e.turno === f.turno) &&
    (f.tipo === "todos" || e.tipo_escala === f.tipo) &&
    (!q || e.funcionario_nome.toLowerCase().includes(q) || (e.especialidade || "").toLowerCase().includes(q))
  );
}

export function ultimaAtualizacao(escalas) {
  const t = escalas.map((e) => new Date(e.updated_date || e.created_date).getTime()).filter((n) => !isNaN(n));
  return t.length ? new Date(Math.max(...t)) : null;
}

export function exportarEscalasCSV(escalas, nome = "escalas") {
  const cab = ["Data", "Profissional", "Categoria", "Registro", "Especialidade", "Unidade", "Entrada", "Saída", "Turno", "Situação"];
  const linhas = escalas.map((e) => [
    e.data, e.funcionario_nome, e.funcao, e.registro_profissional, e.especialidade || "", e.unidade_nome,
    e.hora_entrada, e.hora_saida + (viraDia(e) ? " (+1 dia)" : ""), TURNOS[e.turno] || e.turno || "", "Escala prevista",
  ]);
  const csv = [cab, ...linhas].map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${nome}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}