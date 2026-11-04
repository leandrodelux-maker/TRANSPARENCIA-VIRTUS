import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/admin/ui/Gaveta";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarDays, Save, Wand2 } from "lucide-react";
import { toast } from "sonner";
import FuncionariosCheckList from "@/components/admin/escalas/FuncionariosCheckList";
import { format, eachDayOfInterval, startOfMonth, endOfMonth, getDay } from "date-fns";

export default function CriarEscalasMensais() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [modoGeracao, setModoGeracao] = useState("manual");
  const [tipoEscala, setTipoEscala] = useState("saude");
  const [mesAno, setMesAno] = useState(format(new Date(), "yyyy-MM"));
  const [diasSelecionados, setDiasSelecionados] = useState([]);
  const [horarioPadrao, setHorarioPadrao] = useState({
    hora_entrada: "07:00",
    hora_saida: "17:00",
    intervalo_inicio: "11:00",
    intervalo_fim: "13:00",
    turno: "manha_tarde"
  });

  const HORARIOS_TURNO = {
    manha: { hora_entrada: "07:00", hora_saida: "11:00", intervalo_inicio: "", intervalo_fim: "" },
    tarde: { hora_entrada: "13:00", hora_saida: "17:00", intervalo_inicio: "", intervalo_fim: "" },
    manha_tarde: { hora_entrada: "07:00", hora_saida: "17:00", intervalo_inicio: "11:00", intervalo_fim: "13:00" },
  };
  
  const [padraoSelecionado, setPadraoSelecionado] = useState("");
  const [modoDistribuicao, setModoDistribuicao] = useState("fixo");
  const [funcionariosSelecionados, setFuncionariosSelecionados] = useState([]);
  const [salvarComoPadrao, setSalvarComoPadrao] = useState(false);
  const [nomePadrao, setNomePadrao] = useState("");

  const [formDataSaude, setFormDataSaude] = useState({
    funcionario_id: "",
    categoria: "enfermeiro",
    especialidade: "",
    unidade_id: "",
  });

  const [formDataMotorista, setFormDataMotorista] = useState({
    funcionario_id: "",
    tipo: "motorista",
    unidade_id: "",
  });

  const queryClient = useQueryClient();

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const { data: padroes = [] } = useQuery({
    queryKey: ["padroes-escala"],
    queryFn: () => base44.entities.PadraoEscala.filter({ ativo: true }),
  });

  const createEscalasMutation = useMutation({
    mutationFn: async (escalas) => {
      if (tipoEscala === "saude") {
        return await base44.entities.EscalaSaude.bulkCreate(escalas);
      } else if (tipoEscala === "geral") {
        return await base44.entities.EscalaFuncionario.bulkCreate(escalas);
      } else {
        return await base44.entities.EscalaMotoristaGuarda.bulkCreate(escalas);
      }
    },
    onSuccess: (_, escalas) => {
      queryClient.invalidateQueries({ queryKey: ["escalas-saude"] });
      queryClient.invalidateQueries({ queryKey: ["escalas-motorista"] });
      toast.success(`${escalas.length} escalas criadas com sucesso!`);
      resetForm();
    },
  });

  const salvarPadraoMutation = useMutation({
    mutationFn: (padrao) => base44.entities.PadraoEscala.create(padrao),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["padroes-escala"] });
      toast.success("Padrão salvo com sucesso!");
    },
  });

  const diasDoMes = useMemo(() => {
    const [ano, mes] = mesAno.split('-').map(Number);
    const date = new Date(ano, mes - 1, 1);
    return eachDayOfInterval({
      start: startOfMonth(date),
      end: endOfMonth(date)
    });
  }, [mesAno]);

  const toggleDia = (dia) => {
    const dataKey = format(dia, "yyyy-MM-dd");
    if (diasSelecionados.includes(dataKey)) {
      setDiasSelecionados(diasSelecionados.filter(d => d !== dataKey));
    } else {
      setDiasSelecionados([...diasSelecionados, dataKey]);
    }
  };

  const selecionarDiaSemana = (diaSemana) => {
    const novosDias = diasDoMes
      .filter(dia => getDay(dia) === diaSemana)
      .map(dia => format(dia, "yyyy-MM-dd"));
    
    const todosJaSelecionados = novosDias.every(d => diasSelecionados.includes(d));
    
    if (todosJaSelecionados) {
      setDiasSelecionados(diasSelecionados.filter(d => !novosDias.includes(d)));
    } else {
      const combined = [...new Set([...diasSelecionados, ...novosDias])];
      setDiasSelecionados(combined);
    }
  };

  const carregarPadrao = (padraoId) => {
    const padrao = padroes.find(p => p.id === padraoId);
    if (!padrao) return;

    setTipoEscala(padrao.tipo_escala);
    setHorarioPadrao({
      hora_entrada: padrao.horario_entrada,
      hora_saida: padrao.horario_saida,
      intervalo_inicio: padrao.intervalo_inicio || "",
      intervalo_fim: padrao.intervalo_fim || "",
      turno: padrao.turno
    });
    setModoDistribuicao(padrao.modo_distribuicao);
    setFuncionariosSelecionados(padrao.funcionarios_ids);
    
    const diasDaSemana = padrao.dias_semana || [];
    const novosDiasSelecionados = diasDoMes
      .filter(dia => diasDaSemana.includes(getDay(dia)))
      .map(dia => format(dia, "yyyy-MM-dd"));
    setDiasSelecionados(novosDiasSelecionados);

    if (padrao.tipo_escala === "saude") {
      setFormDataSaude({
        ...formDataSaude,
        categoria: padrao.categoria || "enfermeiro",
        unidade_id: padrao.unidade_id || ""
      });
    } else {
      setFormDataMotorista({
        ...formDataMotorista,
        tipo: padrao.tipo || "motorista",
        unidade_id: padrao.unidade_id || ""
      });
    }
  };

  const gerarEscalasAutomaticas = () => {
    if (funcionariosSelecionados.length === 0) {
      toast.error("Selecione pelo menos um funcionário");
      return [];
    }

    if (diasSelecionados.length === 0) {
      toast.error("Selecione pelo menos um dia");
      return [];
    }

    const escalas = [];
    const diasOrdenados = [...diasSelecionados].sort();

    if (modoDistribuicao === "fixo") {
      funcionariosSelecionados.forEach(funcId => {
        diasOrdenados.forEach(data => {
          escalas.push(criarEscala(funcId, data));
        });
      });
    } else if (modoDistribuicao === "rotativo") {
      diasOrdenados.forEach((data, index) => {
        const funcId = funcionariosSelecionados[index % funcionariosSelecionados.length];
        escalas.push(criarEscala(funcId, data));
      });
    } else if (modoDistribuicao === "intercalado") {
      const diasPorFunc = Math.ceil(diasOrdenados.length / funcionariosSelecionados.length);
      funcionariosSelecionados.forEach((funcId, funcIndex) => {
        const inicio = funcIndex * diasPorFunc;
        const fim = Math.min(inicio + diasPorFunc, diasOrdenados.length);
        diasOrdenados.slice(inicio, fim).forEach(data => {
          escalas.push(criarEscala(funcId, data));
        });
      });
    }

    return escalas;
  };

  const criarEscala = (funcionarioId, data) => {
    if (tipoEscala === "saude") {
      return {
        funcionario_id: funcionarioId,
        data,
        categoria: formDataSaude.categoria,
        especialidade: formDataSaude.especialidade || "",
        unidade_id: formDataSaude.unidade_id,
        ...horarioPadrao
      };
    } else {
      return {
        funcionario_id: funcionarioId,
        data,
        tipo: formDataMotorista.tipo,
        unidade_id: formDataMotorista.unidade_id,
        ...horarioPadrao
      };
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    let escalas = [];

    if (tipoEscala === "geral") {
      if (!funcionariosSelecionados.length || !diasSelecionados.length) {
        toast.error("Selecione os funcionários e os dias");
        return;
      }
      const codigo = { manha_tarde: "D", manha: "M", tarde: "T" }[horarioPadrao.turno] || "6H";
      const { turno, ...horario } = horarioPadrao;
      const escalasGerais = funcionariosSelecionados.flatMap(id => {
        const f = funcionarios.find(x => x.id === id);
        return diasSelecionados.map(data => ({ funcionario_id: id, data, codigo, unidade_id: f?.unidade_id, ...horario }));
      });
      createEscalasMutation.mutate(escalasGerais);
      return;
    }

    if (modoGeracao === "automatico") {
      escalas = gerarEscalasAutomaticas();
      if (escalas.length === 0) return;
    } else {
      if (diasSelecionados.length === 0) {
        toast.error("Selecione pelo menos um dia");
        return;
      }

      escalas = diasSelecionados.map(data => {
        if (tipoEscala === "saude") {
          return {
            ...formDataSaude,
            data,
            ...horarioPadrao
          };
        } else {
          return {
            ...formDataMotorista,
            data,
            ...horarioPadrao
          };
        }
      });
    }

    if (salvarComoPadrao && nomePadrao) {
      const diasSemana = [...new Set(diasSelecionados.map(d => getDay(new Date(d))))];
      const padrao = {
        nome: nomePadrao,
        tipo_escala: tipoEscala,
        funcionarios_ids: modoGeracao === "automatico" ? funcionariosSelecionados : [
          tipoEscala === "saude" ? formDataSaude.funcionario_id : formDataMotorista.funcionario_id
        ],
        dias_semana: diasSemana,
        horario_entrada: horarioPadrao.hora_entrada,
        horario_saida: horarioPadrao.hora_saida,
        intervalo_inicio: horarioPadrao.intervalo_inicio,
        intervalo_fim: horarioPadrao.intervalo_fim,
        turno: horarioPadrao.turno,
        unidade_id: tipoEscala === "saude" ? formDataSaude.unidade_id : formDataMotorista.unidade_id,
        categoria: tipoEscala === "saude" ? formDataSaude.categoria : undefined,
        tipo: tipoEscala === "motorista" ? formDataMotorista.tipo : undefined,
        modo_distribuicao: modoDistribuicao,
        ativo: true
      };
      salvarPadraoMutation.mutate(padrao);
    }

    createEscalasMutation.mutate(escalas);
  };

  const resetForm = () => {
    setDiasSelecionados([]);
    setFuncionariosSelecionados([]);
    setPadraoSelecionado("");
    setSalvarComoPadrao(false);
    setNomePadrao("");
    setModoGeracao("manual");
    setFormDataSaude({
      funcionario_id: "",
      categoria: "enfermeiro",
      especialidade: "",
      unidade_id: "",
    });
    setFormDataMotorista({
      funcionario_id: "",
      tipo: "motorista",
      unidade_id: "",
    });
    setDialogOpen(false);
  };

  const funcionariosFiltrados = useMemo(() => {
    if (tipoEscala === "saude") {
      const cat = formDataSaude.categoria;
      return funcionarios.filter(f => {
        const cargo = (f.cargo || "").toUpperCase();
        const tecnico = f.setor === "tecnico_enfermagem" || cargo.includes("TEC");
        if (cat === "medico") return f.setor === "medico" || cargo.includes("MEDIC") || cargo.includes("MÉDIC");
        if (cat === "tecnico_enfermagem") return tecnico;
        return f.setor === "enfermagem" && !tecnico;
      });
    } else if (tipoEscala === "geral") {
      return funcionarios.filter(f => f.ativo !== false && !["enfermagem", "medico", "tecnico_enfermagem"].includes(f.setor));
    } else {
      return funcionarios.filter(f => ["motorista", "guarda"].includes(f.setor));
    }
  }, [funcionarios, tipoEscala, formDataSaude.categoria]);

  const toggleFuncionario = (funcId) => {
    if (funcionariosSelecionados.includes(funcId)) {
      setFuncionariosSelecionados(funcionariosSelecionados.filter(id => id !== funcId));
    } else {
      setFuncionariosSelecionados([...funcionariosSelecionados, funcId]);
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <CalendarDays className="w-4 h-4 mr-2" /> Criar Escalas Mensais
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Geração Automática de Escalas Mensais</DialogTitle>
        </DialogHeader>

        <Tabs value={modoGeracao} onValueChange={setModoGeracao}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Criação Manual</TabsTrigger>
            <TabsTrigger value="automatico">Geração Automática</TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            {modoGeracao === "automatico" && padroes.length > 0 && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <Label className="mb-2 block">Carregar Padrão Salvo</Label>
                  <Select value={padraoSelecionado} onValueChange={(v) => { setPadraoSelecionado(v); carregarPadrao(v); }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um padrão existente" />
                    </SelectTrigger>
                    <SelectContent>
                      {padroes.filter(p => p.tipo_escala === tipoEscala).map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo de Escala</Label>
                <Select value={tipoEscala} onValueChange={setTipoEscala}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="saude">Profissionais de Saúde</SelectItem>
                    <SelectItem value="motorista">Motoristas/Guardas</SelectItem>
                    <SelectItem value="geral">Demais Funcionários</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Mês/Ano</Label>
                <Input
                  type="month"
                  value={mesAno}
                  onChange={(e) => {
                    setMesAno(e.target.value);
                    setDiasSelecionados([]);
                  }}
                />
              </div>
            </div>

            {tipoEscala === "geral" && (
              <FuncionariosCheckList funcionarios={funcionariosFiltrados} selecionados={funcionariosSelecionados} onChange={setFuncionariosSelecionados} />
            )}

            {tipoEscala !== "geral" && <TabsContent value="manual">
              {tipoEscala === "saude" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Profissional *</Label>
                    <Select value={formDataSaude.funcionario_id} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, funcionario_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {funcionariosFiltrados.map(f => (
                          <SelectItem key={f.id} value={f.id}>{f.nome_completo} - {f.cargo}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Categoria *</Label>
                    <Select value={formDataSaude.categoria} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, categoria: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="enfermeiro">Enfermeiro</SelectItem>
                        <SelectItem value="medico">Médico</SelectItem>
                        <SelectItem value="tecnico_enfermagem">Técnico de Enfermagem</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Unidade *</Label>
                    <Select value={formDataSaude.unidade_id} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, unidade_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Profissional *</Label>
                    <Select value={formDataMotorista.funcionario_id} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, funcionario_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {funcionariosFiltrados.map(f => (
                          <SelectItem key={f.id} value={f.id}>{f.nome_completo} - {f.cargo}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Tipo *</Label>
                    <Select value={formDataMotorista.tipo} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, tipo: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="motorista">Motorista</SelectItem>
                        <SelectItem value="guarda">Guarda</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Local *</Label>
                    <Select value={formDataMotorista.unidade_id} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, unidade_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </TabsContent>}

            {tipoEscala !== "geral" && <TabsContent value="automatico">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Wand2 className="w-4 h-4" />
                    Seleção de Funcionários e Distribuição
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Modo de Distribuição</Label>
                    <Select value={modoDistribuicao} onValueChange={setModoDistribuicao}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixo">Fixo - Todos trabalham nos mesmos dias</SelectItem>
                        <SelectItem value="rotativo">Rotativo - Alterna entre funcionários por dia</SelectItem>
                        <SelectItem value="intercalado">Intercalado - Divide dias entre funcionários</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Funcionários ({funcionariosSelecionados.length} selecionados)</Label>
                      <Button 
                        type="button" 
                        size="sm" 
                        variant="outline"
                        onClick={() => setFuncionariosSelecionados(funcionariosFiltrados.map(f => f.id))}
                      >
                        Selecionar Todos
                      </Button>
                    </div>
                    <div className="border rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
                      {funcionariosFiltrados.map(func => (
                        <div key={func.id} className="flex items-center gap-2">
                          <Checkbox
                            checked={funcionariosSelecionados.includes(func.id)}
                            onCheckedChange={() => toggleFuncionario(func.id)}
                          />
                          <label className="text-sm cursor-pointer" onClick={() => toggleFuncionario(func.id)}>
                            {func.nome_completo} - {func.cargo}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {tipoEscala === "saude" ? (
                      <>
                        <div>
                          <Label>Categoria *</Label>
                          <Select value={formDataSaude.categoria} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, categoria: value })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="enfermeiro">Enfermeiro</SelectItem>
                              <SelectItem value="medico">Médico</SelectItem>
                              <SelectItem value="tecnico_enfermagem">Técnico de Enfermagem</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Unidade *</Label>
                          <Select value={formDataSaude.unidade_id} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, unidade_id: value })}>
                            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                            <SelectContent>
                              {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <Label>Tipo *</Label>
                          <Select value={formDataMotorista.tipo} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, tipo: value })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="motorista">Motorista</SelectItem>
                              <SelectItem value="guarda">Guarda</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Local *</Label>
                          <Select value={formDataMotorista.unidade_id} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, unidade_id: value })}>
                            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                            <SelectContent>
                              {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>}

          <div className="border-t pt-4">
            <Label className="text-base font-semibold mb-3 block">Horário Padrão</Label>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Turno</Label>
                <Select value={horarioPadrao.turno} onValueChange={(value) => setHorarioPadrao({ ...horarioPadrao, ...(HORARIOS_TURNO[value] || { intervalo_inicio: "", intervalo_fim: "" }), turno: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manha_tarde">Manhã e Tarde (com intervalo)</SelectItem>
                    <SelectItem value="manha">Manhã</SelectItem>
                    <SelectItem value="tarde">Tarde</SelectItem>
                    <SelectItem value="noite">Noite</SelectItem>
                    <SelectItem value="plantao_12h">Plantão 12h</SelectItem>
                    <SelectItem value="plantao_24h">Plantão 24h</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Hora Entrada</Label>
                <Input type="time" value={horarioPadrao.hora_entrada} onChange={(e) => setHorarioPadrao({ ...horarioPadrao, hora_entrada: e.target.value })} />
              </div>
              <div>
                <Label>Hora Saída</Label>
                <Input type="time" value={horarioPadrao.hora_saida} onChange={(e) => setHorarioPadrao({ ...horarioPadrao, hora_saida: e.target.value })} />
              </div>
            </div>
            {horarioPadrao.turno === "manha_tarde" && (
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="flex items-end text-sm text-gray-500 pb-2">Intervalo (almoço)</div>
                <div>
                  <Label>Saída para intervalo</Label>
                  <Input type="time" value={horarioPadrao.intervalo_inicio} onChange={(e) => setHorarioPadrao({ ...horarioPadrao, intervalo_inicio: e.target.value })} />
                </div>
                <div>
                  <Label>Retorno do intervalo</Label>
                  <Input type="time" value={horarioPadrao.intervalo_fim} onChange={(e) => setHorarioPadrao({ ...horarioPadrao, intervalo_fim: e.target.value })} />
                </div>
              </div>
            )}
          </div>

          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-base font-semibold">Selecione os Dias</Label>
              <Badge variant="secondary">{diasSelecionados.length} dias selecionados</Badge>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <Button type="button" size="sm" variant="outline" onClick={() => selecionarDiaSemana(1)}>
                Todas Segundas
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => selecionarDiaSemana(2)}>
                Todas Terças
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => selecionarDiaSemana(3)}>
                Todas Quartas
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => selecionarDiaSemana(4)}>
                Todas Quintas
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => selecionarDiaSemana(5)}>
                Todas Sextas
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => selecionarDiaSemana(6)}>
                Todos Sábados
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => selecionarDiaSemana(0)}>
                Todos Domingos
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setDiasSelecionados([])}>
                Limpar
              </Button>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((dia) => (
                <div key={dia} className="text-center text-xs font-semibold text-gray-600 py-1">
                  {dia}
                </div>
              ))}
              
              {Array.from({ length: getDay(diasDoMes[0]) }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              
              {diasDoMes.map((dia) => {
                const dataKey = format(dia, "yyyy-MM-dd");
                const selecionado = diasSelecionados.includes(dataKey);

                return (
                  <button
                    key={dataKey}
                    type="button"
                    onClick={() => toggleDia(dia)}
                    className={`p-2 text-sm rounded border transition-colors ${
                      selecionado
                        ? "bg-green-600 text-white border-green-700"
                        : "bg-white hover:bg-gray-100 border-gray-300"
                    }`}
                  >
                    {format(dia, "d")}
                  </button>
                );
              })}
            </div>
          </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={salvarComoPadrao}
                  onCheckedChange={setSalvarComoPadrao}
                />
                <Label className="cursor-pointer flex items-center gap-2" onClick={() => setSalvarComoPadrao(!salvarComoPadrao)}>
                  <Save className="w-4 h-4" />
                  Salvar como padrão para uso futuro
                </Label>
              </div>
              
              {salvarComoPadrao && (
                <Input
                  placeholder="Nome do padrão (ex: Escala Rotativa Enfermagem)"
                  value={nomePadrao}
                  onChange={(e) => setNomePadrao(e.target.value)}
                />
              )}
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                {modoGeracao === "automatico" || tipoEscala === "geral"
                  ? `Gerar Escalas (${diasSelecionados.length} dias × ${funcionariosSelecionados.length} funcionários)`
                  : `Criar ${diasSelecionados.length} Escalas`
                }
              </Button>
            </div>
          </form>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}