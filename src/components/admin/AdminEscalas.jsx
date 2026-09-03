import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import CriarEscalasMensais from "./CriarEscalasMensais";
import ExportarEscalasPDF from "./ExportarEscalasPDF";
import ExportarEscalasPDFPremium from "./ExportarEscalasPDFPremium";
import ExportarEscalasPortal from "./ExportarEscalasPortal";
import { registrarAuditoria } from "../utils/auditoria";

export default function AdminEscalas({ canEdit }) {
  const [tipoEscala, setTipoEscala] = useState("saude");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [paginaAtualSaude, setPaginaAtualSaude] = useState(1);
  const [paginaAtualMotorista, setPaginaAtualMotorista] = useState(1);
  const itensPorPagina = 10;
  const [formDataSaude, setFormDataSaude] = useState({
    funcionario_id: "",
    data: format(new Date(), "yyyy-MM-dd"),
    categoria: "enfermeiro",
    especialidade: "",
    turno: "manha",
    hora_entrada: "07:00",
    hora_saida: "13:00",
    unidade_id: "",
    observacoes: "",
  });

  const [formDataMotorista, setFormDataMotorista] = useState({
    funcionario_id: "",
    data: format(new Date(), "yyyy-MM-dd"),
    tipo: "motorista",
    turno: "manha",
    hora_entrada: "07:00",
    hora_saida: "13:00",
    unidade_id: "",
    observacoes: "",
  });

  const queryClient = useQueryClient();

  const { data: escalasSaude = [] } = useQuery({
    queryKey: ["escalas-saude"],
    queryFn: () => base44.entities.EscalaSaude.list("-data", 500),
  });

  const { data: escalasMotorista = [] } = useQuery({
    queryKey: ["escalas-motorista"],
    queryFn: () => base44.entities.EscalaMotoristaGuarda.list("-data", 500),
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const createSaudeMutation = useMutation({
    mutationFn: (data) => base44.entities.EscalaSaude.create(data),
    onSuccess: async (newEscala, variables) => {
      queryClient.invalidateQueries({ queryKey: ["escalas-saude"] });
      toast.success("Escala criada!");
      const func = funcionarios.find(f => f.id === variables.funcionario_id);
      await registrarAuditoria({
        acao: "criar",
        modulo: "escalas",
        entidade: "EscalaSaude",
        registro_id: newEscala.id,
        registro_descricao: `${func?.nome_completo || 'Profissional'} - ${variables.data}`,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const createMotoristaMutation = useMutation({
    mutationFn: (data) => base44.entities.EscalaMotoristaGuarda.create(data),
    onSuccess: async (newEscala, variables) => {
      queryClient.invalidateQueries({ queryKey: ["escalas-motorista"] });
      toast.success("Escala criada!");
      const func = funcionarios.find(f => f.id === variables.funcionario_id);
      await registrarAuditoria({
        acao: "criar",
        modulo: "escalas",
        entidade: "EscalaMotoristaGuarda",
        registro_id: newEscala.id,
        registro_descricao: `${func?.nome_completo || 'Profissional'} - ${variables.data}`,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateSaudeMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.EscalaSaude.update(id, data),
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["escalas-saude"] });
      toast.success("Escala atualizada!");
      const func = funcionarios.find(f => f.id === data.funcionario_id);
      await registrarAuditoria({
        acao: "editar",
        modulo: "escalas",
        entidade: "EscalaSaude",
        registro_id: id,
        registro_descricao: `${func?.nome_completo || 'Profissional'} - ${data.data}`,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const updateMotoristaMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.EscalaMotoristaGuarda.update(id, data),
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["escalas-motorista"] });
      toast.success("Escala atualizada!");
      const func = funcionarios.find(f => f.id === data.funcionario_id);
      await registrarAuditoria({
        acao: "editar",
        modulo: "escalas",
        entidade: "EscalaMotoristaGuarda",
        registro_id: id,
        registro_descricao: `${func?.nome_completo || 'Profissional'} - ${data.data}`,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteSaudeMutation = useMutation({
    mutationFn: (id) => base44.entities.EscalaSaude.delete(id),
    onSuccess: async (_, id) => {
      const escalaExcluida = escalasSaude.find(e => e.id === id);
      const func = funcionarios.find(f => f.id === escalaExcluida?.funcionario_id);
      queryClient.invalidateQueries({ queryKey: ["escalas-saude"] });
      toast.success("Escala excluída!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "escalas",
        entidade: "EscalaSaude",
        registro_id: id,
        registro_descricao: escalaExcluida ? `${func?.nome_completo || 'Profissional'} - ${escalaExcluida.data}` : "Escala",
        dados_anteriores: escalaExcluida
      });
    },
  });

  const deleteMotoristaMutation = useMutation({
    mutationFn: (id) => base44.entities.EscalaMotoristaGuarda.delete(id),
    onSuccess: async (_, id) => {
      const escalaExcluida = escalasMotorista.find(e => e.id === id);
      const func = funcionarios.find(f => f.id === escalaExcluida?.funcionario_id);
      queryClient.invalidateQueries({ queryKey: ["escalas-motorista"] });
      toast.success("Escala excluída!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "escalas",
        entidade: "EscalaMotoristaGuarda",
        registro_id: id,
        registro_descricao: escalaExcluida ? `${func?.nome_completo || 'Profissional'} - ${escalaExcluida.data}` : "Escala",
        dados_anteriores: escalaExcluida
      });
    },
  });

  const deleteManySaudeMutation = useMutation({
    mutationFn: (funcionarioId) => base44.entities.EscalaSaude.deleteMany({ funcionario_id: funcionarioId }),
    onSuccess: async (_, funcionarioId) => {
      const func = funcionarios.find(f => f.id === funcionarioId);
      queryClient.invalidateQueries({ queryKey: ["escalas-saude"] });
      toast.success("Todas as escalas deste profissional foram excluídas!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "escalas",
        entidade: "EscalaSaude",
        registro_descricao: `${func?.nome_completo || 'Profissional'} - Exclusão em massa`,
        detalhes: `Excluídas todas as escalas de ${func?.nome_completo || 'profissional'}`
      });
    },
  });

  const deleteManyMotoristaMutation = useMutation({
    mutationFn: (funcionarioId) => base44.entities.EscalaMotoristaGuarda.deleteMany({ funcionario_id: funcionarioId }),
    onSuccess: async (_, funcionarioId) => {
      const func = funcionarios.find(f => f.id === funcionarioId);
      queryClient.invalidateQueries({ queryKey: ["escalas-motorista"] });
      toast.success("Todas as escalas deste profissional foram excluídas!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "escalas",
        entidade: "EscalaMotoristaGuarda",
        registro_descricao: `${func?.nome_completo || 'Profissional'} - Exclusão em massa`,
        detalhes: `Excluídas todas as escalas de ${func?.nome_completo || 'profissional'}`
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (tipoEscala === "saude") {
      if (editingItem) {
        updateSaudeMutation.mutate({ id: editingItem.id, data: formDataSaude });
      } else {
        createSaudeMutation.mutate(formDataSaude);
      }
    } else {
      if (editingItem) {
        updateMotoristaMutation.mutate({ id: editingItem.id, data: formDataMotorista });
      } else {
        createMotoristaMutation.mutate(formDataMotorista);
      }
    }
  };

  const escalasPorFuncionarioSaude = useMemo(() => {
    const agrupadas = {};
    escalasSaude.forEach(escala => {
      const funcionario = funcionarios.find(f => f.id === escala.funcionario_id);
      const nomeFunc = funcionario?.nome_completo || "N/A";
      if (!agrupadas[nomeFunc]) {
        agrupadas[nomeFunc] = [];
      }
      agrupadas[nomeFunc].push(escala);
    });
    return Object.entries(agrupadas).sort((a, b) => a[0].localeCompare(b[0]));
  }, [escalasSaude, funcionarios]);

  const escalasPorFuncionarioMotorista = useMemo(() => {
    const agrupadas = {};
    escalasMotorista.forEach(escala => {
      const funcionario = funcionarios.find(f => f.id === escala.funcionario_id);
      const nomeFunc = funcionario?.nome_completo || "N/A";
      if (!agrupadas[nomeFunc]) {
        agrupadas[nomeFunc] = [];
      }
      agrupadas[nomeFunc].push(escala);
    });
    return Object.entries(agrupadas).sort((a, b) => a[0].localeCompare(b[0]));
  }, [escalasMotorista, funcionarios]);

  const escalasSaudePaginadas = useMemo(() => {
    const inicio = (paginaAtualSaude - 1) * itensPorPagina;
    const fim = inicio + itensPorPagina;
    return escalasPorFuncionarioSaude.slice(inicio, fim);
  }, [escalasPorFuncionarioSaude, paginaAtualSaude]);

  const escalasMotoristaPaginadas = useMemo(() => {
    const inicio = (paginaAtualMotorista - 1) * itensPorPagina;
    const fim = inicio + itensPorPagina;
    return escalasPorFuncionarioMotorista.slice(inicio, fim);
  }, [escalasPorFuncionarioMotorista, paginaAtualMotorista]);

  const totalPaginasSaude = Math.ceil(escalasPorFuncionarioSaude.length / itensPorPagina);
  const totalPaginasMotorista = Math.ceil(escalasPorFuncionarioMotorista.length / itensPorPagina);

  const resetForm = () => {
    setFormDataSaude({
      funcionario_id: "",
      data: format(new Date(), "yyyy-MM-dd"),
      categoria: "enfermeiro",
      especialidade: "",
      turno: "manha",
      hora_entrada: "07:00",
      hora_saida: "13:00",
      unidade_id: "",
      observacoes: "",
    });
    setFormDataMotorista({
      funcionario_id: "",
      data: format(new Date(), "yyyy-MM-dd"),
      tipo: "motorista",
      turno: "manha",
      hora_entrada: "07:00",
      hora_saida: "13:00",
      unidade_id: "",
      observacoes: "",
    });
    setEditingItem(null);
    setDialogOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Escalas de Trabalho</h2>
        {canEdit && (
          <div className="flex gap-2">
            <ExportarEscalasPDFPremium
              escalasSaude={escalasSaude}
              escalasMotorista={escalasMotorista}
              funcionarios={funcionarios}
              unidades={unidades}
            />
            <ExportarEscalasPortal />
            <ExportarEscalasPDF 
              escalasSaude={escalasSaude}
              escalasMotorista={escalasMotorista}
              funcionarios={funcionarios}
            />
            <CriarEscalasMensais />
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" /> Nova Escala
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar Escala" : "Nova Escala"}</DialogTitle>
              </DialogHeader>
              <Tabs value={tipoEscala} onValueChange={setTipoEscala}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="saude">Profissionais de Saúde</TabsTrigger>
                  <TabsTrigger value="motorista">Motoristas/Guardas</TabsTrigger>
                </TabsList>

                <TabsContent value="saude">
                  <form onSubmit={handleSubmit} className="space-y-4">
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
                        <Label>Data *</Label>
                        <Input type="date" value={formDataSaude.data} onChange={(e) => setFormDataSaude({ ...formDataSaude, data: e.target.value })} required />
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
                        <Label>Turno *</Label>
                        <Select value={formDataSaude.turno} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, turno: value })}>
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
                        <Label>Hora Entrada *</Label>
                        <Input type="time" value={formDataSaude.hora_entrada} onChange={(e) => setFormDataSaude({ ...formDataSaude, hora_entrada: e.target.value })} required />
                      </div>
                      <div>
                        <Label>Hora Saída *</Label>
                        <Input type="time" value={formDataSaude.hora_saida} onChange={(e) => setFormDataSaude({ ...formDataSaude, hora_saida: e.target.value })} required />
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
                    <div className="flex justify-end gap-3">
                      <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                      <Button type="submit" className="bg-green-600 hover:bg-green-700">
                        {editingItem ? "Atualizar" : "Criar"}
                      </Button>
                    </div>
                  </form>
                </TabsContent>

                <TabsContent value="motorista">
                  <form onSubmit={handleSubmit} className="space-y-4">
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
                        <Label>Data *</Label>
                        <Input type="date" value={formDataMotorista.data} onChange={(e) => setFormDataMotorista({ ...formDataMotorista, data: e.target.value })} required />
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
                        <Label>Turno *</Label>
                        <Select value={formDataMotorista.turno} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, turno: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="manha">Manhã</SelectItem>
                            <SelectItem value="tarde">Tarde</SelectItem>
                            <SelectItem value="noite">Noite</SelectItem>
                            <SelectItem value="plantao_24h">Plantão 24h</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Hora Entrada *</Label>
                        <Input type="time" value={formDataMotorista.hora_entrada} onChange={(e) => setFormDataMotorista({ ...formDataMotorista, hora_entrada: e.target.value })} required />
                      </div>
                      <div>
                        <Label>Hora Saída *</Label>
                        <Input type="time" value={formDataMotorista.hora_saida} onChange={(e) => setFormDataMotorista({ ...formDataMotorista, hora_saida: e.target.value })} required />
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
                    <div className="flex justify-end gap-3">
                      <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                      <Button type="submit" className="bg-green-600 hover:bg-green-700">
                        {editingItem ? "Atualizar" : "Criar"}
                      </Button>
                    </div>
                  </form>
                </TabsContent>
              </Tabs>
            </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      <Tabs defaultValue="saude">
        <TabsList>
          <TabsTrigger value="saude">Profissionais de Saúde</TabsTrigger>
          <TabsTrigger value="motorista">Motoristas/Guardas</TabsTrigger>
        </TabsList>

        <TabsContent value="saude">
          <div className="space-y-4">
            {escalasSaudePaginadas.map(([nomeFuncionario, escalas]) => (
              <Card key={nomeFuncionario}>
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-lg">{nomeFuncionario}</CardTitle>
                  {canEdit && escalas.length > 0 && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (confirm(`Deseja excluir TODAS as ${escalas.length} escalas de ${nomeFuncionario}?`)) {
                          deleteManySaudeMutation.mutate(escalas[0].funcionario_id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Excluir Todas
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Turno</TableHead>
                        <TableHead>Horário</TableHead>
                        {canEdit && <TableHead>Ações</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {escalas.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{format(new Date(item.data), "dd/MM/yyyy")}</TableCell>
                          <TableCell><Badge variant="secondary">{item.categoria}</Badge></TableCell>
                          <TableCell><Badge variant="outline">{item.turno}</Badge></TableCell>
                          <TableCell>{item.hora_entrada} - {item.hora_saida}</TableCell>
                          {canEdit && (
                            <TableCell>
                              <div className="flex gap-2">
                                <Button 
                                  size="icon" 
                                  variant="ghost" 
                                  onClick={() => {
                                    setEditingItem(item);
                                    setFormDataSaude({
                                      funcionario_id: item.funcionario_id,
                                      data: item.data,
                                      categoria: item.categoria,
                                      especialidade: item.especialidade || "",
                                      turno: item.turno,
                                      hora_entrada: item.hora_entrada,
                                      hora_saida: item.hora_saida,
                                      unidade_id: item.unidade_id,
                                      observacoes: item.observacoes || "",
                                    });
                                    setTipoEscala("saude");
                                    setDialogOpen(true);
                                  }}
                                >
                                  <Pencil className="w-4 h-4 text-blue-500" />
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => { if (confirm("Deseja excluir?")) deleteSaudeMutation.mutate(item.id); }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
            
            {totalPaginasSaude > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPaginaAtualSaude(p => Math.max(1, p - 1))}
                  disabled={paginaAtualSaude === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-600">
                  Página {paginaAtualSaude} de {totalPaginasSaude}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPaginaAtualSaude(p => Math.min(totalPaginasSaude, p + 1))}
                  disabled={paginaAtualSaude === totalPaginasSaude}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="motorista">
          <div className="space-y-4">
            {escalasMotoristaPaginadas.map(([nomeFuncionario, escalas]) => (
              <Card key={nomeFuncionario}>
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-lg">{nomeFuncionario}</CardTitle>
                  {canEdit && escalas.length > 0 && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (confirm(`Deseja excluir TODAS as ${escalas.length} escalas de ${nomeFuncionario}?`)) {
                          deleteManyMotoristaMutation.mutate(escalas[0].funcionario_id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Excluir Todas
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Turno</TableHead>
                        <TableHead>Horário</TableHead>
                        {canEdit && <TableHead>Ações</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {escalas.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{format(new Date(item.data), "dd/MM/yyyy")}</TableCell>
                          <TableCell><Badge variant="secondary">{item.tipo}</Badge></TableCell>
                          <TableCell><Badge variant="outline">{item.turno}</Badge></TableCell>
                          <TableCell>{item.hora_entrada} - {item.hora_saida}</TableCell>
                          {canEdit && (
                            <TableCell>
                              <div className="flex gap-2">
                                <Button 
                                  size="icon" 
                                  variant="ghost" 
                                  onClick={() => {
                                    setEditingItem(item);
                                    setFormDataMotorista({
                                      funcionario_id: item.funcionario_id,
                                      data: item.data,
                                      tipo: item.tipo,
                                      turno: item.turno,
                                      hora_entrada: item.hora_entrada,
                                      hora_saida: item.hora_saida,
                                      unidade_id: item.unidade_id,
                                      observacoes: item.observacoes || "",
                                    });
                                    setTipoEscala("motorista");
                                    setDialogOpen(true);
                                  }}
                                >
                                  <Pencil className="w-4 h-4 text-blue-500" />
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => { if (confirm("Deseja excluir?")) deleteMotoristaMutation.mutate(item.id); }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
            
            {totalPaginasMotorista > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPaginaAtualMotorista(p => Math.max(1, p - 1))}
                  disabled={paginaAtualMotorista === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-600">
                  Página {paginaAtualMotorista} de {totalPaginasMotorista}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPaginaAtualMotorista(p => Math.min(totalPaginasMotorista, p + 1))}
                  disabled={paginaAtualMotorista === totalPaginasMotorista}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}