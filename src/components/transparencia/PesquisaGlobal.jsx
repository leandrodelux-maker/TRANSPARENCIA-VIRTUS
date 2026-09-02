import React, { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Building2, Users, Car, Pill, Calendar, X, MapPin, Phone, Clock, ChevronRight, Stethoscope } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import Fuse from "fuse.js";

const LIMITE_INICIAL = 3;

const categoriaConfig = {
  medicamentos: { icon: Pill, label: "Medicamentos", tab: "medicamentos", cor: "text-pink-600 bg-pink-50 border-pink-100" },
  funcionarios: { icon: Users, label: "Funcionários", tab: "funcionarios", cor: "text-blue-600 bg-blue-50 border-blue-100" },
  unidades: { icon: Building2, label: "Unidades de Saúde", tab: "unidades", cor: "text-emerald-600 bg-emerald-50 border-emerald-100" },
  frota: { icon: Car, label: "Frota", tab: "frota", cor: "text-purple-600 bg-purple-50 border-purple-100" },
  escalas: { icon: Calendar, label: "Escalas", tab: "escalas", cor: "text-amber-600 bg-amber-50 border-amber-100" },
};

export default function PesquisaGlobal({ isOpen, onClose, onNavigate }) {
  const [termoPesquisa, setTermoPesquisa] = useState("");
  const [verTodos, setVerTodos] = useState({});

  const { data: unidades = [], isLoading: loadingUnidades } = useQuery({
    queryKey: ["unidades-pesquisa"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }),
    enabled: isOpen
  });

  const { data: funcionarios = [], isLoading: loadingFuncionarios } = useQuery({
    queryKey: ["funcionarios-pesquisa"],
    queryFn: () => base44.entities.Funcionario.filter({ ativo: true }),
    enabled: isOpen
  });

  const { data: veiculos = [], isLoading: loadingVeiculos } = useQuery({
    queryKey: ["veiculos-pesquisa"],
    queryFn: () => base44.entities.Veiculo.list(),
    enabled: isOpen
  });

  const { data: medicamentos = [], isLoading: loadingMedicamentos } = useQuery({
    queryKey: ["medicamentos-pesquisa"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }),
    enabled: isOpen
  });

  const { data: escalasSaude = [] } = useQuery({
    queryKey: ["escalas-saude-pesquisa"],
    queryFn: () => base44.entities.EscalaSaude.list("-data", 200),
    enabled: isOpen
  });

  const { data: escalasMotorista = [] } = useQuery({
    queryKey: ["escalas-motorista-pesquisa"],
    queryFn: () => base44.entities.EscalaMotoristaGuarda.list("-data", 200),
    enabled: isOpen
  });

  const fuseUnidades = useMemo(() => new Fuse(unidades, { keys: ['nome', 'endereco', 'bairro', 'tipo'], threshold: 0.3 }), [unidades]);
  const fuseFuncionarios = useMemo(() => new Fuse(funcionarios, { keys: ['nome_completo', 'cargo', 'setor'], threshold: 0.3 }), [funcionarios]);
  const fuseVeiculos = useMemo(() => new Fuse(veiculos, { keys: ['placa', 'modelo', 'tipo'], threshold: 0.3 }), [veiculos]);
  const fuseMedicamentos = useMemo(() => new Fuse(medicamentos, { keys: ['nome', 'principio_ativo', 'forma_farmaceutica'], threshold: 0.3 }), [medicamentos]);

  // Escalas: buscar por nome do funcionário
  const escalas = useMemo(() => [...escalasSaude, ...escalasMotorista], [escalasSaude, escalasMotorista]);

  const resultados = useMemo(() => {
    if (!termoPesquisa || termoPesquisa.length < 2) {
      return { medicamentos: [], funcionarios: [], unidades: [], frota: [], escalas: [] };
    }
    const medicamentosRes = fuseMedicamentos.search(termoPesquisa).map(r => r.item);
    const funcionariosRes = fuseFuncionarios.search(termoPesquisa).map(r => r.item);
    const unidadesRes = fuseUnidades.search(termoPesquisa).map(r => r.item);
    const frotaRes = fuseVeiculos.search(termoPesquisa).map(r => r.item);

    // Escalas: filtrar pelas escalas cujo funcionário está nos resultados de funcionários
    const funcIds = new Set(funcionariosRes.map(f => f.id));
    const termo = termoPesquisa.toLowerCase();
    const escalasRes = escalas
      .filter(e => funcIds.has(e.funcionario_id) || (e.observacoes || "").toLowerCase().includes(termo))
      .slice(0, 20);

    return { medicamentos: medicamentosRes, funcionarios: funcionariosRes, unidades: unidadesRes, frota: frotaRes, escalas: escalasRes };
  }, [termoPesquisa, fuseMedicamentos, fuseFuncionarios, fuseUnidades, fuseVeiculos, escalas]);

  useEffect(() => { setVerTodos({}); }, [termoPesquisa]);

  const isLoading = loadingUnidades || loadingFuncionarios || loadingVeiculos || loadingMedicamentos;
  const totalResultados = Object.values(resultados).reduce((acc, arr) => acc + arr.length, 0);

  const handleNavigate = (tab) => {
    if (onNavigate) { onNavigate(tab); onClose(); }
  };

  const renderSecao = (key, items, renderItem) => {
    const cfg = categoriaConfig[key];
    if (items.length === 0) return null;
    const expandido = verTodos[key];
    const visiveis = expandido ? items : items.slice(0, LIMITE_INICIAL);
    const restantes = items.length - LIMITE_INICIAL;
    return (
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <div className={`p-1.5 rounded-lg ${cfg.cor.split(' ').slice(0, 2).join(' ')}`}><cfg.icon className="w-4 h-4" /></div>
          <h3 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">{cfg.label}</h3>
          <Badge variant="secondary" className="text-xs">{items.length}</Badge>
        </div>
        <div className="space-y-1.5">
          {visiveis.map((item) => renderItem(item, () => handleNavigate(cfg.tab)))}
          {!expandido && restantes > 0 && (
            <button onClick={() => setVerTodos(v => ({ ...v, [key]: true }))} className="w-full text-sm font-medium text-green-700 hover:text-green-800 hover:bg-green-50 rounded-lg py-2 transition-colors flex items-center justify-center gap-1">
              Ver todos ({items.length}) <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-emerald-600" /> Pesquisar no Portal
          </DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Pesquisar no portal..."
            value={termoPesquisa}
            onChange={(e) => setTermoPesquisa(e.target.value)}
            className="pl-11 pr-10 h-12 text-base rounded-xl"
            autoFocus
            aria-label="Pesquisar no portal"
          />
          {termoPesquisa && (
            <button onClick={() => setTermoPesquisa("")} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto mt-3 space-y-5">
          {isLoading && termoPesquisa.length >= 2 && (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          )}

          {!isLoading && termoPesquisa.length >= 2 && totalResultados === 0 && (
            <div className="text-center py-10">
              <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3"><Search className="w-7 h-7 text-gray-400" /></div>
              <p className="text-gray-500 text-sm">Nenhum resultado para "{termoPesquisa}"</p>
            </div>
          )}

          {termoPesquisa.length < 2 && !isLoading && (
            <div className="text-center py-10">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-3"><Search className="w-7 h-7 text-emerald-600" /></div>
              <p className="text-gray-600 font-medium text-sm">Comece a digitar para pesquisar</p>
              <p className="text-xs text-gray-400 mt-1">Medicamentos, funcionários, unidades, frota e escalas</p>
            </div>
          )}

          {/* Unidades */}
          {renderSecao("unidades", resultados.unidades, (unidade, nav) => (
            <button key={unidade.id} onClick={nav} className="w-full text-left p-3 border border-emerald-100 rounded-xl hover:bg-emerald-50 transition-colors flex items-start gap-3">
              <div className="p-2 bg-emerald-50 rounded-lg flex-shrink-0"><Building2 className="w-4 h-4 text-emerald-600" /></div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 text-sm">{unidade.nome}</h4>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-gray-500"><MapPin className="w-3 h-3" /><span className="truncate">{unidade.endereco}{unidade.bairro ? ` — ${unidade.bairro}` : ""}</span></div>
                {unidade.telefone && <div className="flex items-center gap-1.5 mt-0.5 text-xs text-gray-500"><Phone className="w-3 h-3" />{unidade.telefone}</div>}
              </div>
              <Badge className="bg-emerald-100 text-emerald-800 border-0 flex-shrink-0">{unidade.tipo}</Badge>
            </button>
          ))}

          {/* Funcionários */}
          {renderSecao("funcionarios", resultados.funcionarios, (func, nav) => {
            const unidadeVinculada = unidades.find(u => u.id === func.unidade_id);
            return (
              <button key={func.id} onClick={nav} className="w-full text-left p-3 border border-blue-100 rounded-xl hover:bg-blue-50 transition-colors flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0"><Users className="w-4 h-4 text-blue-600" /></div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 text-sm">{func.nome_completo}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-xs text-gray-500">{func.cargo}</span>
                    {unidadeVinculada && <span className="text-xs text-gray-400">• {unidadeVinculada.nome}</span>}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
              </button>
            );
          })}

          {/* Medicamentos */}
          {renderSecao("medicamentos", resultados.medicamentos, (med, nav) => {
            const isZero = med.estoque_atual === 0;
            const isLow = !isZero && med.estoque_atual <= (med.estoque_minimo || 0);
            const statusLabel = isZero ? "Indisponível" : isLow ? "Estoque baixo" : "Disponível";
            const statusCor = isZero ? "bg-red-100 text-red-700" : isLow ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700";
            return (
              <button key={med.id} onClick={nav} className="w-full text-left p-3 border border-pink-100 rounded-xl hover:bg-pink-50 transition-colors flex items-start gap-3">
                <div className="p-2 bg-pink-50 rounded-lg flex-shrink-0"><Pill className="w-4 h-4 text-pink-600" /></div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 text-sm">{med.nome}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    {med.dosagem && <span className="text-xs text-gray-500">{med.dosagem}</span>}
                    {med.forma_farmaceutica && <span className="text-xs text-gray-400">• {med.forma_farmaceutica}</span>}
                  </div>
                </div>
                <Badge className={`border-0 flex-shrink-0 ${statusCor}`}>{statusLabel}</Badge>
              </button>
            );
          })}

          {/* Frota */}
          {renderSecao("frota", resultados.frota, (veiculo, nav) => (
            <button key={veiculo.id} onClick={nav} className="w-full text-left p-3 border border-purple-100 rounded-xl hover:bg-purple-50 transition-colors flex items-start gap-3">
              <div className="p-2 bg-purple-50 rounded-lg flex-shrink-0"><Car className="w-4 h-4 text-purple-600" /></div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 text-sm">{veiculo.modelo}</h4>
                <p className="text-xs text-gray-500 mt-0.5">Placa: {veiculo.placa}</p>
              </div>
              <Badge className="bg-purple-100 text-purple-800 border-0 flex-shrink-0">{veiculo.tipo}</Badge>
            </button>
          ))}

          {/* Escalas */}
          {renderSecao("escalas", resultados.escalas, (escala, nav) => {
            const func = funcionarios.find(f => f.id === escala.funcionario_id);
            const unidade = unidades.find(u => u.id === escala.unidade_id);
            return (
              <button key={escala.id} onClick={nav} className="w-full text-left p-3 border border-amber-100 rounded-xl hover:bg-amber-50 transition-colors flex items-start gap-3">
                <div className="p-2 bg-amber-50 rounded-lg flex-shrink-0"><Calendar className="w-4 h-4 text-amber-600" /></div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 text-sm">{func?.nome_completo || "Profissional"}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-xs text-gray-500">{format(new Date(escala.data), "dd/MM/yyyy", { locale: ptBR })}</span>
                    <span className="text-xs text-gray-400">• {escala.turno}</span>
                    {unidade && <span className="text-xs text-gray-400">• {unidade.nome}</span>}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
              </button>
            );
          })}
        </div>

        {totalResultados > 0 && (
          <div className="border-t pt-3 text-xs text-gray-400 text-center">{totalResultados} resultado{totalResultados !== 1 ? 's' : ''}</div>
        )}
      </DialogContent>
    </Dialog>
  );
}