import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import IndicadoresPonto from "@/components/ponto/IndicadoresPonto";
import DetalheServidor from "@/components/ponto/DetalheServidor";

const TODOS = "todos";

export default function PontoEletronico() {
  const [competencia, setCompetencia] = useState("");
  const [unidade, setUnidade] = useState(TODOS);
  const [cargo, setCargo] = useState(TODOS);
  const [busca, setBusca] = useState("");
  const [selecionado, setSelecionado] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["ponto-servidores", competencia],
    queryFn: async () => (await base44.functions.invoke("buscarServidores", competencia ? { competencia } : {})).data,
    refetchInterval: 60000,
  });

  const servidores = (data?.servers || []).filter(s =>
    (unidade === TODOS || s.unit_id === unidade) && (cargo === TODOS || s.position === cargo) &&
    s.name?.toLowerCase().includes(busca.toLowerCase()));
  const compAtual = competencia || data?.targetCompetencia;

  return (
    <div className="space-y-5">
      <div>
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-institucional hover:underline"><ArrowLeft className="w-4 h-4" />Voltar</Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">Painel de Transparência — Ponto Eletrônico</h1>
        <p className="text-sm text-gray-500">Jornada de trabalho em tempo real{data?.lastUpdate && ` · Última atualização: ${new Date(data.lastUpdate + "Z").toLocaleString("pt-BR")}`}</p>
      </div>
      {isLoading ? <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-institucional" /></div> : <>
        <IndicadoresPonto ind={data?.indicators} />
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-56"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" /><Input className="pl-9 h-10" placeholder="Buscar por nome" value={busca} onChange={e => setBusca(e.target.value)} /></div>
          <Select value={compAtual} onValueChange={setCompetencia}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>{(data?.competencias || []).map(c => <SelectItem key={c} value={c}>{c.split("-").reverse().join("/")}</SelectItem>)}</SelectContent></Select>
          <Select value={unidade} onValueChange={setUnidade}><SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value={TODOS}>Todas as unidades</SelectItem>{(data?.units || []).map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent></Select>
          <Select value={cargo} onValueChange={setCargo}><SelectTrigger className="w-60"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value={TODOS}>Todos os cargos</SelectItem>{(data?.cargos || []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
        </div>
        <div className="admin-card overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="text-left">Servidor</th><th className="text-left">Cargo</th><th className="text-left">Unidade</th><th className="text-right">Horas previstas</th><th className="text-right">Horas trabalhadas</th><th className="text-right">Dias trabalhados</th><th className="text-left">Situação</th></tr></thead>
            <tbody>
              {servidores.length === 0 && <tr><td colSpan={7} className="text-center text-gray-500">Nenhum servidor encontrado.</td></tr>}
              {servidores.map(s => (
                <tr key={s.public_id} onClick={() => setSelecionado(s)} className="border-t cursor-pointer">
                  <td className="font-medium text-gray-900 capitalize">{s.name}</td><td>{s.position}</td><td>{s.unit_name}</td>
                  <td className="text-right">{s.expected_hours}</td><td className="text-right">{s.worked_hours}</td><td className="text-right">{s.worked_days}</td>
                  <td><span className="px-2 py-1 rounded-full text-xs bg-gray-100">{s.situation}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>}
      <DetalheServidor servidor={selecionado} competencia={compAtual} onClose={() => setSelecionado(null)} />
    </div>
  );
}