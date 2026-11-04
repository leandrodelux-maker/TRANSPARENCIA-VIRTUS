import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { Download, Calendar, Filter } from "lucide-react";
import { jsPDF } from "jspdf";
import { format, parse, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";

const CORES = {
  medico: "#3b82f6",
  enfermeiro: "#8b5cf6",
  tecnico_enfermagem: "#ec4899",
  motorista: "#f97316",
  guarda: "#6b7280",
  fundo: "#f8fafc",
  texto: "#1e293b",
  textoClaro: "#ffffff",
  textoSecundario: "#64748b",
  borda: "#e2e8f0"
};

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : [0, 0, 0];
};

export default function ExportarEscalasPortal() {
  const [isOpen, setIsOpen] = useState(false);
  const [mesAno, setMesAno] = useState(format(new Date(), "yyyy-MM"));
  const [categoria, setCategoria] = useState("todas");
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const escalas = await base44.entities.EscalaSaude.list();
      const funcionarios = await base44.entities.Funcionario.list();
      const unidades = await base44.entities.UnidadeSaude.list();
      const config = await base44.entities.ConfiguracaoTransparencia.list();

      const configData = config[0] || {};

      const [year, month] = mesAno.split("-");
      const monthStart = startOfMonth(new Date(`${year}-${month}-01`));
      const monthEnd = endOfMonth(monthStart);
      const dias = eachDayOfInterval({ start: monthStart, end: monthEnd });

      const escalasDoMes = escalas.filter(esc => {
        const dataEsc = new Date(esc.data);
        const isSameMonth = dataEsc.getMonth() === monthStart.getMonth() && 
                           dataEsc.getFullYear() === monthStart.getFullYear();
        const mesmaCategoria = categoria === "todas" || esc.categoria === categoria;
        return isSameMonth && mesmaCategoria;
      });

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      let yPosition = 15;
      let pageCount = 1;

      const addHeader = () => {
        const titulo = configData.titulo_principal || "Portal de Transparência";
        const subtitulo = configData.subtitulo || "Secretaria de Saúde de Moiporá - GO";

        doc.setFillColor(...hexToRgb(configData.cor_fundo_topo || "#16a34a"));
        doc.rect(0, 0, pageWidth, 30, "F");

        doc.setTextColor(...hexToRgb(configData.cor_texto_topo || "#ffffff"));
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(titulo, 10, 12);

        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.text(subtitulo, 10, 20);

        doc.setDrawColor(...hexToRgb("#dcfce7"));
        doc.setLineWidth(1);
        doc.line(0, 30, pageWidth, 30);
      };

      const addFooter = () => {
        const pageHeight = doc.internal.pageSize.height;
        const footerY = pageHeight - 10;

        doc.setDrawColor(...hexToRgb(CORES.borda));
        doc.setLineWidth(0.5);
        doc.line(0, footerY, pageWidth, footerY);

        doc.setTextColor(...hexToRgb(CORES.texto));
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(`Página ${pageCount}`, pageWidth - 20, footerY + 5);
      };

      // Primeira página
      addHeader();
      yPosition = 40;

      const mesNome = format(monthStart, "MMMM/yyyy", { locale: ptBR });
      doc.setTextColor(...hexToRgb(CORES.texto));
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(`Escalas - ${mesNome.charAt(0).toUpperCase() + mesNome.slice(1)}`, 10, yPosition);
      yPosition += 10;

      // Agrupar escalas por data
      const escalasAgrupadas = {};
      dias.forEach(dia => {
        const chave = format(dia, "yyyy-MM-dd");
        escalasAgrupadas[chave] = escalasDoMes.filter(esc => esc.data === chave);
      });

      Object.entries(escalasAgrupadas).forEach(([data, escs]) => {
        if (escs.length === 0) return;

        // Verificar se precisa de nova página
        if (yPosition > pageHeight - 50) {
          addFooter();
          doc.addPage();
          pageCount++;
          addHeader();
          yPosition = 40;
        }

        // Título do dia
        const dataFormatada = format(new Date(data), "EEEE, d 'de' MMMM", { locale: ptBR });
        doc.setTextColor(...hexToRgb(CORES.texto));
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(dataFormatada.charAt(0).toUpperCase() + dataFormatada.slice(1), 10, yPosition);
        yPosition += 8;

        // Cards em grid (3 colunas)
        const cardWidth = (pageWidth - 15) / 3;
        const cardHeight = 28;
        let coluna = 0;
        let linhaY = yPosition;

        escs.forEach((esc, idx) => {
          const xCard = 7 + coluna * cardWidth;

          // Cor de fundo baseada na categoria
          const corCategoria = CORES[esc.categoria] || CORES.medico;
          doc.setFillColor(...hexToRgb(corCategoria));
          doc.rect(xCard, linhaY, cardWidth - 2, 3, "F");

          // Nome do funcionário
          const func = funcionarios.find(f => f.id === esc.funcionario_id);
          doc.setTextColor(...hexToRgb(CORES.textoClaro));
          doc.setFontSize(8);
          doc.setFont("helvetica", "bold");
          doc.text(func?.nome_completo || "N/A", xCard + 2, linhaY + 2.5, { maxWidth: cardWidth - 4 });

          // Conteúdo do card
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(...hexToRgb(corCategoria));
          doc.setLineWidth(0.5);
          doc.rect(xCard, linhaY + 3, cardWidth - 2, cardHeight - 3, "FD");

          doc.setTextColor(...hexToRgb(CORES.texto));
          doc.setFontSize(7);
          doc.setFont("helvetica", "normal");

          let contentY = linhaY + 6;

          // Categoria
          doc.setFont("helvetica", "bold");
          doc.setTextColor(...hexToRgb(corCategoria));
          doc.text(esc.categoria.replace(/_/g, " "), xCard + 2, contentY);

          contentY += 3;
          // Turno
          doc.setFont("helvetica", "normal");
          doc.setTextColor(...hexToRgb(CORES.textoClaro));
          doc.text("Plantão 24h", xCard + 2, contentY);

          contentY += 3;
          // Horário
          doc.setTextColor(...hexToRgb(CORES.texto));
          doc.text(`${esc.hora_entrada}-${esc.hora_saida}`, xCard + 2, contentY);

          contentY += 3;
          // Unidade (Local)
          const unit = unidades.find(u => u.id === esc.unidade_id);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(...hexToRgb(CORES.textoSecundario));
          doc.setFontSize(6);
          doc.text("Local:", xCard + 2, contentY);
          doc.setFont("helvetica", "normal");
          doc.text(`${unit?.nome || "N/A"}`, xCard + 14, contentY, { maxWidth: cardWidth - 16 });

          coluna++;
          if (coluna === 3) {
            coluna = 0;
            linhaY += cardHeight + 2;
          }
        });

        yPosition = linhaY + (coluna > 0 ? cardHeight + 2 : 0) + 5;
      });

      addFooter();

      doc.save(`Escalas_${mesAno}.pdf`);
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
    } finally {
      setIsExporting(false);
      setIsOpen(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="gap-2"
      >
        <Download className="w-4 h-4" />
        Exportar PDF Portal
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Exportar Escalas em Formato Portal</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Mês/Ano</label>
              <Input
                type="month"
                value={mesAno}
                onChange={(e) => setMesAno(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Categoria</label>
              <Select value={categoria} onValueChange={setCategoria}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as Categorias</SelectItem>
                  <SelectItem value="medico">Médico</SelectItem>
                  <SelectItem value="enfermeiro">Enfermeiro</SelectItem>
                  <SelectItem value="tecnico_enfermagem">Técnico Enfermagem</SelectItem>
                  <SelectItem value="motorista">Motorista</SelectItem>
                  <SelectItem value="guarda">Guarda</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleExport} disabled={isExporting}>
                {isExporting ? "Exportando..." : "Exportar PDF"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}