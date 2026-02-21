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

export default function RelatoriosFrotas({ userEmail }) {
  const [periodo, setPeriodo] = useState("mes");
  const [widgetsVisiveis, setWidgetsVisiveis] = useState([
    "veiculos_tipo",
    "status_veiculos",
    "km_por_veiculo",
    "custos_combustivel"
  ]);

  const { data: veiculos = [] } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list(),
  });

  const { data: viagens = [] } = useQuery({
    queryKey: ["viagens"],
    queryFn: () => base44.entities.ViagemVeiculo.list(),
  });

  const { data: manutencoes = [] } = useQuery({
    queryKey: ["manutencoes"],
    queryFn: () => base44.entities.ManutencaoVeiculo.list(),
  });

  const widgetsDisponiveis = [
    { id: "veiculos_tipo", nome: "Veículos por Tipo" },
    { id: "status_veiculos", nome: "Status dos Veículos" },
    { id: "km_por_veiculo", nome: "KM Rodados por Veículo" },
    { id: "custos_combustivel", nome: "Custos com Combustível" }
  ];

  const dadosVeiculosTipo = useMemo(() => {
    const contagem = {};
    veiculos.forEach(v => {
      contagem[v.tipo] = (contagem[v.tipo] || 0) + 1;
    });
    return Object.entries(contagem).map(([tipo, qtd]) => ({ tipo, qtd }));
  }, [veiculos]);

  const dadosStatusVeiculos = useMemo(() => {
    const contagem = {};
    veiculos.forEach(v => {
      contagem[v.status] = (contagem[v.status] || 0) + 1;
    });
    return Object.entries(contagem).map(([status, qtd]) => ({ status, qtd }));
  }, [veiculos]);

  const dadosKmPorVeiculo = useMemo(() => {
    const kmPorVeiculo = {};
    viagens.forEach(v => {
      if (v.km_rodados) {
        kmPorVeiculo[v.veiculo_id] = (kmPorVeiculo[v.veiculo_id] || 0) + v.km_rodados;
      }
    });
    
    return Object.entries(kmPorVeiculo)
      .map(([veiculoId, km]) => {
        const veiculo = veiculos.find(v => v.id === veiculoId);
        return { 
          veiculo: veiculo?.placa || veiculoId.substring(0, 8), 
          km: Math.round(km) 
        };
      })
      .sort((a, b) => b.km - a.km)
      .slice(0, 10);
  }, [viagens, veiculos]);

  const totalCombustivel = useMemo(() => {
    return viagens.reduce((acc, v) => acc + (v.valor_abastecimento || 0), 0);
  }, [viagens]);

  const totalManutencao = useMemo(() => {
    return manutencoes.reduce((acc, m) => acc + (m.valor || 0), 0);
  }, [manutencoes]);

  const exportarPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Relatório - Gestão de Frotas", 20, 20);
    doc.setFontSize(12);
    doc.text(`Período: ${periodo === "mes" ? "Mês Atual" : "Ano Atual"}`, 20, 30);
    doc.text(`Data: ${new Date().toLocaleDateString()}`, 20, 37);

    let y = 50;
    doc.setFontSize(14);
    doc.text("Resumo Geral", 20, y);
    y += 10;
    doc.setFontSize(11);
    doc.text(`Total de Veículos: ${veiculos.length}`, 20, y);
    y += 7;
    doc.text(`Total de Viagens: ${viagens.length}`, 20, y);
    y += 7;
    doc.text(`Custo Total Combustível: R$ ${totalCombustivel.toFixed(2)}`, 20, y);
    y += 7;
    doc.text(`Custo Total Manutenção: R$ ${totalManutencao.toFixed(2)}`, 20, y);

    doc.save("relatorio-frotas.pdf");
    toast.success("PDF exportado com sucesso!");
  };

  const exportarCSV = () => {
    let csv = "Relatório - Gestão de Frotas\n\n";
    csv += "Veículos por Tipo\n";
    csv += "Tipo,Quantidade\n";
    dadosVeiculosTipo.forEach(item => {
      csv += `${item.tipo},${item.qtd}\n`;
    });

    csv += "\n\nKM Rodados por Veículo\n";
    csv += "Veículo,KM\n";
    dadosKmPorVeiculo.forEach(item => {
      csv += `${item.veiculo},${item.km}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "relatorio-frotas.csv";
    a.click();
    toast.success("CSV exportado com sucesso!");
  };

  const salvarPreferencias = async () => {
    const preferencias = await base44.entities.DashboardPreferencia.filter({ 
      usuario_email: userEmail, 
      modulo: "frotas" 
    });

    if (preferencias.length > 0) {
      await base44.entities.DashboardPreferencia.update(preferencias[0].id, {
        widgets_visiveis: widgetsVisiveis
      });
    } else {
      await base44.entities.DashboardPreferencia.create({
        usuario_email: userEmail,
        modulo: "frotas",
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
        {widgetsVisiveis.includes("veiculos_tipo") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Veículos por Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dadosVeiculosTipo}
                    dataKey="qtd"
                    nameKey="tipo"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {dadosVeiculosTipo.map((entry, index) => (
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

        {widgetsVisiveis.includes("status_veiculos") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status dos Veículos</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosStatusVeiculos}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="qtd" fill="#0891b2" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("km_por_veiculo") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top 10 - KM Rodados</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosKmPorVeiculo} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="veiculo" type="category" width={80} />
                  <Tooltip />
                  <Bar dataKey="km" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {widgetsVisiveis.includes("custos_combustivel") && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Resumo de Custos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium">Total de Veículos</span>
                  <span className="text-2xl font-bold text-green-600">{veiculos.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium">Custo Combustível</span>
                  <span className="text-2xl font-bold text-blue-600">
                    R$ {totalCombustivel.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium">Custo Manutenção</span>
                  <span className="text-2xl font-bold text-purple-600">
                    R$ {totalManutencao.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                  <span className="text-sm font-medium">Total Geral</span>
                  <span className="text-2xl font-bold text-orange-600">
                    R$ {(totalCombustivel + totalManutencao).toFixed(2)}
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