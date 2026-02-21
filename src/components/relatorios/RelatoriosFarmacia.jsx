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

export default function RelatoriosFarmacia({ userEmail }) {
  const [periodo, setPeriodo] = useState("mes");
  const [widgetsVisiveis, setWidgetsVisiveis] = useState([
    "medicamentos_forma",
    "movimentacoes_tipo",
    "estoque_critico",
    "dispensacoes_mes"
  ]);

  const { data: medicamentos = [] } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.list(),
  });

  const { data: movimentacoes = [] } = useQuery({
    queryKey: ["movimentacoes"],
    queryFn: () => base44.entities.MovimentacaoMedicamento.list(),
  });

  const widgetsDisponiveis = [
    { id: "medicamentos_forma", nome: "Medicamentos por Forma Farmacêutica" },
    { id: "movimentacoes_tipo", nome: "Movimentações por Tipo" },
    { id: "estoque_critico", nome: "Estoque Crítico" },
    { id: "dispensacoes_mes", nome: "Dispensações do Mês" }
  ];

  const dadosMedicamentosForma = useMemo(() => {
    const contagem = {};
    medicamentos.forEach(m => {
      contagem[m.forma_farmaceutica] = (contagem[m.forma_farmaceutica] || 0) + 1;
    });
    return Object.entries(contagem).map(([forma, qtd]) => ({ forma, qtd }));
  }, [medicamentos]);

  const dadosMovimentacoesTipo = useMemo(() => {
    const contagem = {};
    movimentacoes.forEach(m => {
      contagem[m.tipo_movimentacao] = (contagem[m.tipo_movimentacao] || 0) + 1;
    });
    return Object.entries(contagem).map(([tipo, qtd]) => ({ tipo, qtd }));
  }, [movimentacoes]);

  const medicamentosEstoqueCritico = useMemo(() => {
    return medicamentos
      .filter(m => m.estoque_atual <= (m.estoque_minimo || 0))
      .sort((a, b) => a.estoque_atual - b.estoque_atual)
      .slice(0, 10)
      .map(m => ({
        nome: m.nome.length > 20 ? m.nome.substring(0, 20) + "..." : m.nome,
        estoque: m.estoque_atual
      }));
  }, [medicamentos]);

  const totalDispensacoes = useMemo(() => {
    return movimentacoes.filter(m => m.tipo_movimentacao === "dispensacao").length;
  }, [movimentacoes]);

  const exportarPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Relatório - Gestão Farmacêutica", 20, 20);
    doc.setFontSize(12);
    doc.text(`Período: ${periodo === "mes" ? "Mês Atual" : "Ano Atual"}`, 20, 30);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 20, 37);

    let y = 50;
    doc.setFontSize(14);
    doc.text("Resumo Geral", 20, y);
    y += 10;
    doc.setFontSize(11);
    doc.text(`Total de Medicamentos: ${medicamentos.length}`, 20, y);
    y += 7;
    doc.text(`Total de Movimentações: ${movimentacoes.length}`, 20, y);
    y += 7;
    doc.text(`Total de Dispensações: ${totalDispensacoes}`, 20, y);
    y += 7;
    doc.text(`Medicamentos em Estoque Crítico: ${medicamentosEstoqueCritico.length}`, 20, y);

    doc.save("relatorio-farmacia.pdf");
    toast.success("PDF exportado com sucesso!");
  };

  const exportarCSV = () => {
    let csv = "Relatório - Gestão Farmacêutica\n\n";
    csv += "Medicamentos por Forma Farmacêutica\n";
    csv += "Forma,Quantidade\n";
    dadosMedicamentosForma.forEach(item => {
      csv += `${item.forma},${item.qtd}\n`;
    });

    csv += "\n\nMovimentações por Tipo\n";
    csv += "Tipo,Quantidade\n";
    dadosMovimentacoesTipo.forEach(item => {
      csv += `${item.tipo},${item.qtd}\n`;
    });

    csv += "\n\nEstoque Crítico\n";
    csv += "Medicamento,Estoque Atual\n";
    medicamentosEstoqueCritico.forEach(item => {
      csv += `${item.nome},${item.estoque}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "relatorio-farmacia.csv";
    a.click();
    toast.success("CSV exportado com sucesso!");
  };

  const salvarPreferencias = async () => {
    const preferencias = await base44.entities.DashboardPreferencia.filter({ 
      usuario_email: userEmail, 
      modulo: "farmacia" 
    });

    if (preferencias.length > 0) {
      await base44.entities.DashboardPreferencia.update(preferencias[0].id, {
        widgets_visiveis: widgetsVisiveis
      });
    } else {
      await base44.entities.DashboardPreferencia.create({
        usuario_email: userEmail,
        modulo: "farmacia",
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
        {widgetsVisiveis.includes("medicamentos_forma") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Medicamentos por Forma</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dadosMedicamentosForma}
                    dataKey="qtd"
                    nameKey="forma"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {dadosMedicamentosForma.map((entry, index) => (
                      <Cell key={index} fill={CORES[index % CORES.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("movimentacoes_tipo") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Movimentações por Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosMovimentacoesTipo}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="tipo" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="qtd" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("estoque_critico") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top 10 - Estoque Crítico</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={medicamentosEstoqueCritico} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="nome" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="estoque" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("dispensacoes_mes") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Resumo Estatístico</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium">Total de Medicamentos</span>
                  <span className="text-2xl font-bold text-green-600">{medicamentos.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium">Total de Movimentações</span>
                  <span className="text-2xl font-bold text-blue-600">{movimentacoes.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium">Dispensações</span>
                  <span className="text-2xl font-bold text-purple-600">{totalDispensacoes}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="text-sm font-medium">Estoque Crítico</span>
                  <span className="text-2xl font-bold text-red-600">
                    {medicamentosEstoqueCritico.length}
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