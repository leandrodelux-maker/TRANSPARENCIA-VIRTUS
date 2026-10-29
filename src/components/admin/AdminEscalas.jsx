import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Search, Calendar, Clock, MapPin } from "lucide-react";
import { toast } from "sonner";
import FormSection from "./ui/FormSection";
import FormField from "./ui/FormField";
import StatusBadge from "./ui/StatusBadge";
import PageHeader from "./ui/PageHeader";

const turnoConfig = {
  manha: { label: "Manhã", status: "info" },
  tarde: { label: "Tarde", status: "warning" },
  manha_tarde: { label: "Manhã e Tarde", status: "info" },
  noite: { label: "Plantão Noturno", status: "purple" },
  plantao_12h: { label: "Plantão 12h", status: "success" },
  plantao_24h: { label: "Plantão 24h", status: "danger" },
};
import { format } from "date-fns";
import CriarEscalasMensais from "./CriarEscalasMensais";
import GradeEscalaMensal from "./grade/GradeEscalaMensal";
import GradeDemaisFuncionarios from "./grade/GradeDemaisFuncionarios";
import ExportarEscalasPDF from "./ExportarEscalasPDF";
import ExportarEscalasPDFPremium from "./ExportarEscalasPDFPremium";
import ExportarEscalasPortal from "./ExportarEscalasPortal";
import { registrarAuditoria } from "../utils/auditoria";

export default function AdminEscalas({ canEdit }) {
  const [tipoEscala, setTipoEscala] = useState("saude");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [expandidos, setExpandidos] = useState({});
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

  const unidadesMap = useMemo(() => {
    const map = {};
    unidades.forEach(u => { map[u.id] = u; });
    return map;
  }, [unidades]);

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
    return Object.entries(agrupadas)
      .filter(([nome]) => !search || nome.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a[0].localeCompare(b[0]));
  }, [escalasSaude, funcionarios, search]);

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
    return Object.entries(agrupadas)
      .filter(([nome]) => !search || nome.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a[0].localeCompare(b[0]));
  }, [escalasMotorista, funcionarios, search]);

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
      <PageHeader title="Escalas de Trabalho" description="Plantões e escalas de profissionais de saúde e motoristas.">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar profissional..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-56"
          />
        </div>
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
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <FormSection title="Profissional e Data">
                      <FormField label="Profissional" required>
                        <Select value={formDataSaude.funcionario_id} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, funcionario_id: value })}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {funcionarios.filter(f => ["enfermagem", "medico", "tecnico_enfermagem"].includes(f.setor)).map(f => (
                              <SelectItem key={f.id} value={f.id}>{f.nome_completo} - {f.cargo}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormField>
                      <FormField label="Data" required>
                        <Input type="date" value={formDataSaude.data} onChange={(e) => setFormDataSaude({ ...formDataSaude, data: e.target.value })} required />
                      </FormField>
                    </FormSection>
                    <FormSection title="Horário e Turno">
                      <FormField label="Categoria" required>
                        <Select value={formDataSaude.categoria} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, categoria: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="enfermeiro">Enfermeiro</SelectItem>
                            <SelectItem value="medico">Médico</SelectItem>
                            <SelectItem value="tecnico_enfermagem">Técnico de Enfermagem</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormField>
                      <FormField label="Turno" required>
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
                      </FormField>
                      <FormField label="Hora Entrada" required>
                        <Input type="time" value={formDataSaude.hora_entrada} onChange={(e) => setFormDataSaude({ ...formDataSaude, hora_entrada: e.target.value })} required />
                      </FormField>
                      <FormField label="Hora Saída" required>
                        <Input type="time" value={formDataSaude.hora_saida} onChange={(e) => setFormDataSaude({ ...formDataSaude, hora_saida: e.target.value })} required />
                      </FormField>
                    </FormSection>
                    <FormSection title="Local de Atendimento">
                      <FormField label="Unidade" required className="sm:col-span-2">
                        <Select value={formDataSaude.unidade_id} onValueChange={(value) => setFormDataSaude({ ...formDataSaude, unidade_id: value })}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </FormField>
                    </FormSection>
                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                      <Button type="submit" className="bg-green-600 hover:bg-green-700">
                        {editingItem ? "Atualizar" : "Criar"}
                      </Button>
                    </div>
                  </form>
                </TabsContent>

                <TabsContent value="motorista">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <FormSection title="Profissional e Data">
                      <FormField label="Profissional" required>
                        <Select value={formDataMotorista.funcionario_id} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, funcionario_id: value })}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {funcionarios.filter(f => ["motorista", "guarda"].includes(f.setor)).map(f => (
                              <SelectItem key={f.id} value={f.id}>{f.nome_completo} - {f.cargo}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormField>
                      <FormField label="Data" required>
                        <Input type="date" value={formDataMotorista.data} onChange={(e) => setFormDataMotorista({ ...formDataMotorista, data: e.target.value })} required />
                      </FormField>
                    </FormSection>
                    <FormSection title="Horário e Turno">
                      <FormField label="Tipo" required>
                        <Select value={formDataMotorista.tipo} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, tipo: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="motorista">Motorista</SelectItem>
                            <SelectItem value="guarda">Guarda</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormField>
                      <FormField label="Turno" required>
                        <Select value={formDataMotorista.turno} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, turno: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="manha">Manhã</SelectItem>
                            <SelectItem value="tarde">Tarde</SelectItem>
                            <SelectItem value="noite">Noite</SelectItem>
                            <SelectItem value="plantao_24h">Plantão 24h</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormField>
                      <FormField label="Hora Entrada" required>
                        <Input type="time" value={formDataMotorista.hora_entrada} onChange={(e) => setFormDataMotorista({ ...formDataMotorista, hora_entrada: e.target.value })} required />
                      </FormField>
                      <FormField label="Hora Saída" required>
                        <Input type="time" value={formDataMotorista.hora_saida} onChange={(e) => setFormDataMotorista({ ...formDataMotorista, hora_saida: e.target.value })} required />
                      </FormField>
                    </FormSection>
                    <FormSection title="Local de Trabalho">
                      <FormField label="Local" required className="sm:col-span-2">
                        <Select value={formDataMotorista.unidade_id} onValueChange={(value) => setFormDataMotorista({ ...formDataMotorista, unidade_id: value })}>
                          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </FormField>
                    </FormSection>
                    <div className="flex justify-end gap-3 pt-4 border-t">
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
      </PageHeader>

      <Tabs defaultValue="grade">
        <TabsList>
          <TabsTrigger value="grade">Grade Mensal</TabsTrigger>
          <TabsTrigger value="saude">Profissionais de Saúde</TabsTrigger>
          <TabsTrigger value="motorista">Motoristas/Guardas</TabsTrigger>
          <TabsTrigger value="demais">Demais Funcionários</TabsTrigger>
        </TabsList>

        <TabsContent value="demais">
          <GradeDemaisFuncionarios funcionarios={funcionarios} canEdit={canEdit} />
        </TabsContent>

        <TabsContent value="grade">
          <GradeEscalaMensal escalas={escalasSaude} funcionarios={funcionarios} unidades={unidades} canEdit={canEdit} />
        </TabsContent>

        <TabsContent value="saude">
          <div className="space-y-4">
            {escalasSaudePaginadas.map(([nomeFuncionario, escalas]) => (
              <Card key={nomeFuncionario} className="border-gray-200 shadow-sm">
                <CardHeader className="flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-green-600" />
                    {nomeFuncionario}
                    <span className="text-xs font-normal text-gray-400 ml-1">{escalas.length} escala(s)</span>
                  </CardTitle>
                  <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setExpandidos(prev => ({ ...prev, [nomeFuncionario]: !prev[nomeFuncionario] }))}>
                    {expandidos[nomeFuncionario] ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
                    {expandidos[nomeFuncionario] ? "Ocultar" : "Detalhes"}
                  </Button>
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
                  </div>
                </CardHeader>
                {expandidos[nomeFuncionario] && (
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Turno</TableHead>
                        <TableHead>Horário</TableHead>
                        <TableHead>Unidade</TableHead>
                        {canEdit && <TableHead className="text-right">Ações</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {escalas.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium text-gray-900">{format(new Date(item.data), "dd/MM/yyyy")}</TableCell>
                          <TableCell><StatusBadge status="neutral">{item.categoria}</StatusBadge></TableCell>
                          <TableCell><StatusBadge status={(turnoConfig[item.turno] || {}).status || "neutral"}>{(turnoConfig[item.turno] || {}).label || item.turno}</StatusBadge></TableCell>
                          <TableCell className="text-gray-600">{item.hora_entrada} - {item.hora_saida}</TableCell>
                          <TableCell className="text-gray-600 text-sm">{unidadesMap[item.unidade_id]?.nome || "-"}</TableCell>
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
                )}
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
              <Card key={nomeFuncionario} className="border-gray-200 shadow-sm">
                <CardHeader className="flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-green-600" />
                    {nomeFuncionario}
                    <span className="text-xs font-normal text-gray-400 ml-1">{escalas.length} escala(s)</span>
                  </CardTitle>
                  <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setExpandidos(prev => ({ ...prev, [nomeFuncionario]: !prev[nomeFuncionario] }))}>
                    {expandidos[nomeFuncionario] ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
                    {expandidos[nomeFuncionario] ? "Ocultar" : "Detalhes"}
                  </Button>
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
                  </div>
                </CardHeader>
                {expandidos[nomeFuncionario] && (
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Turno</TableHead>
                        <TableHead>Horário</TableHead>
                        <TableHead>Unidade</TableHead>
                        {canEdit && <TableHead className="text-right">Ações</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {escalas.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium text-gray-900">{format(new Date(item.data), "dd/MM/yyyy")}</TableCell>
                          <TableCell><StatusBadge status="neutral">{item.tipo}</StatusBadge></TableCell>
                          <TableCell><StatusBadge status={(turnoConfig[item.turno] || {}).status || "neutral"}>{(turnoConfig[item.turno] || {}).label || item.turno}</StatusBadge></TableCell>
                          <TableCell className="text-gray-600">{item.hora_entrada} - {item.hora_saida}</TableCell>
                          <TableCell className="text-gray-600 text-sm">{unidadesMap[item.unidade_id]?.nome || "-"}</TableCell>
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
                )}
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