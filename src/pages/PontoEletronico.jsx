import React, { useState } from "react";
import PortalHeader from "@/components/transparencia/PortalHeader";
import Footer from "@/components/transparencia/Footer";
import Acessibilidade from "@/components/transparencia/Acessibilidade";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Loader2, Search } from "lucide-react";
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

  const { data: configuracoes = [] } = useQuery({
    queryKey: ["configuracao-transparencia"],
    queryFn: () => base44.entities.ConfiguracaoTransparencia.list(),
  });
  const config = configuracoes[0] || { titulo_principal: "Portal de Transparência", subtitulo: "Secretaria de Saúde de Moiporá - GO" };

  const servidores = (data?.servers || []).filter(s =>
    (unidade === TODOS || s.unit_id === unidade) && (cargo === TODOS || s.position === cargo) &&
    s.name?.toLowerCase().includes(busca.toLowerCase()));
  const compAtual = competencia || data?.targetCompetencia;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Acessibilidade />
      <PortalHeader config={config} breadcrumb={[{ label: "Início", href: "/" }, { label: "Ponto Eletrônico" }]} />
      <div className="bg-portal-hero text-white border-b-4 border-amber-400">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Painel de Transparência — Ponto Eletrônico</h1>
          <p className="text-white/80">Jornada de trabalho em tempo real{data?.lastUpdate && ` · Última atualização: ${new Date(data.lastUpdate + "Z").toLocaleString("pt-BR")}`}</p>
        </div>
      </div>
      <main id="conteudo" className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 space-y-5">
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
      </main>
      <DetalheServidor servidor={selecionado} competencia={compAtual} onClose={() => setSelecionado(null)} />
      <Footer config={config} />
    </div>
  );
}