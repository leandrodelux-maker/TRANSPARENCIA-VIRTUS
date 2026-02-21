import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CalendarDays, Plus } from "lucide-react";
import { toast } from "sonner";
import { format, eachDayOfInterval, startOfMonth, endOfMonth, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function CriarEscalasMensais() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tipoEscala, setTipoEscala] = useState("saude");
  const [mesAno, setMesAno] = useState(format(new Date(), "yyyy-MM"));
  const [diasSelecionados, setDiasSelecionados] = useState([]);
  const [horarioPadrao, setHorarioPadrao] = useState({
    hora_entrada: "07:00",
    hora_saida: "13:00",
    turno: "manha"
  });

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

  const createEscalasMutation = useMutation({
    mutationFn: async (escalas) => {
      if (tipoEscala === "saude") {
        return await base44.entities.EscalaSaude.bulkCreate(escalas);
      } else {
        return await base44.entities.EscalaMotoristaGuarda.bulkCreate(escalas);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["escalas-saude"] });
      queryClient.invalidateQueries({ queryKey: ["escalas-motorista"] });
      toast.success(`${diasSelecionados.length} escalas criadas com sucesso!`);
      resetForm();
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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (diasSelecionados.length === 0) {
      toast.error("Selecione pelo menos um dia");
      return;
    }

    const escalas = diasSelecionados.map(data => {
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

    createEscalasMutation.mutate(escalas);
  };

  const resetForm = () => {
    setDiasSelecionados([]);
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

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <CalendarDays className="w-4 h-4 mr-2" /> Criar Escalas Mensais
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Escalas em Lote para o Mês</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Tipo de Escala</Label>
              <Select value={tipoEscala} onValueChange={setTipoEscala}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="saude">Profissionais de Saúde</SelectItem>
                  <SelectItem value="motorista">Motoristas/Guardas</SelectItem>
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

          {tipoEscala === "saude" ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Profissional *</Label>
                <Select value={formDataSaude.funcionario_id} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, funcionario_id: value })}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    {funcionarios.filter(f => ["enfermagem", "medico", "tecnico_enfermagem"].includes(f.setor)).map(f => (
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
                    {funcionarios.filter(f => ["motorista", "guarda"].includes(f.setor)).map(f => (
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

          <div className="border-t pt-4">
            <Label className="text-base font-semibold mb-3 block">Horário Padrão</Label>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Turno</Label>
                <Select value={horarioPadrao.turno} onValueChange={(value) => setHorarioPadrao({ ...horarioPadrao, turno: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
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

          <div className="flex justify-end gap-3 border-t pt-4">
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              Criar {diasSelecionados.length} Escalas
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}