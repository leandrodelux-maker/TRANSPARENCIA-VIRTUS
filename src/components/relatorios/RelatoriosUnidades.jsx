import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { BarChart, Bar, PieChart, Pie, LineChart, Line, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download, FileText, Settings } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import jsPDF from "jspdf";

const CORES = ["#16a34a", "#0891b2", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"];

export default function RelatoriosUnidades({ userEmail }) {
  const [periodo, setPeriodo] = useState("mes");
  const [widgetsVisiveis, setWidgetsVisiveis] = useState([
    "distribuicao_tipo",
    "funcionarios_setor",
    "unidades_ativas",
    "crescimento_funcionarios"
  ]);

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const widgetsDisponiveis = [
    { id: "distribuicao_tipo", nome: "Distribuição por Tipo" },
    { id: "funcionarios_setor", nome: "Funcionários por Setor" },
    { id: "unidades_ativas", nome: "Unidades Ativas/Inativas" },
    { id: "crescimento_funcionarios", nome: "Crescimento de Funcionários" }
  ];

  const dadosDistribuicaoTipo = useMemo(() => {
    const contagem = {};
    unidades.forEach(u => {
      contagem[u.tipo] = (contagem[u.tipo] || 0) + 1;
    });
    return Object.entries(contagem).map(([tipo, qtd]) => ({ tipo, qtd }));
  }, [unidades]);

  const dadosFuncionariosSetor = useMemo(() => {
    const contagem = {};
    funcionarios.forEach(f => {
      contagem[f.setor] = (contagem[f.setor] || 0) + 1;
    });
    return Object.entries(contagem).map(([setor, qtd]) => ({ setor, qtd }));
  }, [funcionarios]);

  const dadosUnidadesAtivas = useMemo(() => {
    const ativas = unidades.filter(u => u.ativa).length;
    const inativas = unidades.length - ativas;
    return [
      { nome: "Ativas", valor: ativas },
      { nome: "Inativas", valor: inativas }
    ];
  }, [unidades]);

  const exportarPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Relatório - Gestão de Unidades", 20, 20);
    doc.setFontSize(12);
    doc.text(`Período: ${periodo === "mes" ? "Mês Atual" : "Ano Atual"}`, 20, 30);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 20, 37);

    let y = 50;
    doc.setFontSize(14);
    doc.text("Resumo Geral", 20, y);
    y += 10;
    doc.setFontSize(11);
    doc.text(`Total de Unidades: ${unidades.length}`, 20, y);
    y += 7;
    doc.text(`Unidades Ativas: ${unidades.filter(u => u.ativa).length}`, 20, y);
    y += 7;
    doc.text(`Total de Funcionários: ${funcionarios.length}`, 20, y);
    
    y += 15;
    doc.setFontSize(14);
    doc.text("Distribuição por Tipo", 20, y);
    y += 10;
    doc.setFontSize(10);
    dadosDistribuicaoTipo.forEach(item => {
      doc.text(`${item.tipo}: ${item.qtd}`, 25, y);
      y += 6;
    });

    doc.save("relatorio-unidades.pdf");
    toast.success("PDF exportado com sucesso!");
  };

  const exportarCSV = () => {
    let csv = "Relatório - Gestão de Unidades\n\n";
    csv += "Unidades por Tipo\n";
    csv += "Tipo,Quantidade\n";
    dadosDistribuicaoTipo.forEach(item => {
      csv += `${item.tipo},${item.qtd}\n`;
    });
    
    csv += "\n\nFuncionários por Setor\n";
    csv += "Setor,Quantidade\n";
    dadosFuncionariosSetor.forEach(item => {
      csv += `${item.setor},${item.qtd}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "relatorio-unidades.csv";
    a.click();
    toast.success("CSV exportado com sucesso!");
  };

  const salvarPreferencias = async () => {
    const preferencias = await base44.entities.DashboardPreferencia.filter({ 
      usuario_email: userEmail, 
      modulo: "unidades" 
    });

    if (preferencias.length > 0) {
      await base44.entities.DashboardPreferencia.update(preferencias[0].id, {
        widgets_visiveis: widgetsVisiveis
      });
    } else {
      await base44.entities.DashboardPreferencia.create({
        usuario_email: userEmail,
        modulo: "unidades",
        widgets_visiveis: widgetsVisiveis
      });
    }
    toast.success("Preferências salvas!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <Select value={periodo} onValueChange={setPeriodo}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mes">Mês Atual</SelectItem>
              <SelectItem value="ano">Ano Atual</SelectItem>
            </SelectContent>
          </Select>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Personalizar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Personalizar Dashboard</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                {widgetsDisponiveis.map(widget => (
                  <div key={widget.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={widgetsVisiveis.includes(widget.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setWidgetsVisiveis([...widgetsVisiveis, widget.id]);
                        } else {
                          setWidgetsVisiveis(widgetsVisiveis.filter(w => w !== widget.id));
                        }
                      }}
                    />
                    <label className="text-sm">{widget.nome}</label>
                  </div>
                ))}
                <Button onClick={salvarPreferencias} className="w-full mt-4">
                  Salvar Preferências
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={exportarCSV}>
            <FileText className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
          <Button variant="outline" onClick={exportarPDF}>
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {widgetsVisiveis.includes("distribuicao_tipo") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Distribuição por Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosDistribuicaoTipo}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="tipo" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="qtd" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("funcionarios_setor") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Funcionários por Setor</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosFuncionariosSetor}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="setor" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="qtd" fill="#0891b2" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("unidades_ativas") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status das Unidades</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dadosUnidadesAtivas}
                    dataKey="valor"
                    nameKey="nome"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {dadosUnidadesAtivas.map((entry, index) => (
                      <Cell key={index} fill={CORES[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("crescimento_funcionarios") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Resumo Estatístico</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium">Total de Unidades</span>
                  <span className="text-2xl font-bold text-green-600">{unidades.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium">Total de Funcionários</span>
                  <span className="text-2xl font-bold text-blue-600">{funcionarios.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium">Média Func./Unidade</span>
                  <span className="text-2xl font-bold text-purple-600">
                    {unidades.length > 0 ? (funcionarios.length / unidades.length).toFixed(1) : 0}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}