import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/admin/ui/Gaveta";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { base44 } from "@/api/base44Client";

const CORES = {
  primaria: "#16a34a",
  primariaDark: "#065f46",
  primarioLight: "#dcfce7",
  texto: "#1e293b",
  textoSecundario: "#64748b",
  textoClaro: "#ffffff",
  fundo: "#f8fafc",
  fundoCard: "#ffffff",
  borda: "#e2e8f0",
  bordaLight: "#f1f5f9",
  destaque: "#f0fdf4"
};

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [0, 0, 0];
};

const getTipoContratoLabel = (tipo) => {
  const labels = {
    efetivo: "Efetivo",
    contrato: "Contrato",
    terceirizado: "Terceirizado",
    estagiario: "Estagiário"
  };
  return labels[tipo] || tipo;
};

const getSetorLabel = (setor) => {
  const labels = {
    enfermagem: "Enfermagem",
    medico: "Médico",
    tecnico_enfermagem: "Técnico Enfermagem",
    farmacia: "Farmácia",
    laboratorio: "Laboratório",
    acs: "ACS",
    ace: "ACE",
    administrativo: "Administrativo",
    saude_bucal: "Saúde Bucal",
    motorista: "Motorista",
    guarda: "Guarda",
    limpeza: "Limpeza",
    manutencao: "Manutenção",
    outras_areas: "Outras Áreas"
  };
  return labels[setor] || setor;
};

export default function ExportarFuncionariosPDFPremium({ config = {} }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const addHeader = (doc, pageWidth) => {
    const titulo = config.titulo_principal || "Portal de Transparência";
    const subtitulo = config.subtitulo || "Secretaria de Saúde de Moiporá - GO";

    doc.setFillColor(...hexToRgb(config.cor_fundo_topo || CORES.primaria));
    doc.rect(0, 0, pageWidth, 40, "F");

    doc.setDrawColor(...hexToRgb(CORES.primarioLight));
    doc.setLineWidth(2);
    doc.line(0, 40, pageWidth, 40);

    if (config.logo_url) {
      try {
        doc.addImage(config.logo_url, "PNG", 10, 6, 12, 12);
      } catch (e) {
        // Logo não conseguiu carregar
      }
    }

    doc.setTextColor(...hexToRgb(config.cor_texto_topo || CORES.textoClaro));
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(titulo, config.logo_url ? 28 : 10, 14);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...hexToRgb(config.cor_texto_topo || CORES.textoClaro));
    doc.text(subtitulo, config.logo_url ? 28 : 10, 22);

    doc.setFontSize(8);
    doc.setTextColor(...hexToRgb(config.cor_texto_topo || CORES.textoClaro));
    const dataAtual = format(new Date(), "dd/MM/yyyy HH:mm");
    const widthData = doc.getTextWidth(dataAtual);
    doc.text(dataAtual, pageWidth - widthData - 10, 14);
  };

  const addFooter = (doc, pageNum, pageWidth) => {
    const footerHeight = 18;
    const pageHeight = doc.internal.pageSize.height;
    const footerY = pageHeight - footerHeight;

    doc.setDrawColor(...hexToRgb(CORES.borda));
    doc.setLineWidth(0.5);
    doc.line(0, footerY, pageWidth, footerY);

    doc.setFillColor(...hexToRgb(CORES.fundo));
    doc.rect(0, footerY, pageWidth, footerHeight, "F");

    doc.setTextColor(...hexToRgb(CORES.textoSecundario));
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");

    const copyright = config.footer_texto_copyright || "© 2026 Prefeitura Municipal - Todos os direitos reservados.";
    doc.text(copyright, 10, pageHeight - 6);

    doc.setTextColor(...hexToRgb(CORES.textoSecundario));
    doc.text(`Página ${pageNum}`, pageWidth - 25, pageHeight - 6);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const funcionarios = await base44.entities.Funcionario.list();
      const unidades = await base44.entities.UnidadeSaude.list();
      const configData = await base44.entities.ConfiguracaoTransparencia.list();
      const confData = configData[0] || config;

      if (funcionarios.length === 0) {
        toast.error("Nenhum funcionário encontrado");
        return;
      }

      // Agrupar por unidade
      const funcPorUnidade = {};
      funcionarios.forEach(func => {
        const unidade = unidades.find(u => u.id === func.unidade_id);
        const nomeUnidade = unidade?.nome || "Sem Unidade";
        if (!funcPorUnidade[nomeUnidade]) {
          funcPorUnidade[nomeUnidade] = [];
        }
        funcPorUnidade[nomeUnidade].push(func);
      });

      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      let yPosition = 40;
      let pageCount = 1;

      // Header primeira página
      addHeader(doc, pageWidth);

      // Título
      doc.setTextColor(...hexToRgb(CORES.texto));
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("RELAÇÃO DE FUNCIONÁRIOS", 15, 50);

      // Box informações
      doc.setFillColor(...hexToRgb(CORES.primarioLight));
      doc.rect(15, 53, pageWidth - 30, 12, "F");

      doc.setTextColor(...hexToRgb(CORES.primaria));
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(`Total de Funcionários: ${funcionarios.length}`, 18, 58);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(`Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}`, 18, 63);

      yPosition = 70;

      // Iterar por unidade
      Object.entries(funcPorUnidade).sort().forEach(([nomeUnidade, funcs]) => {
        // Verificar se precisa de nova página
        if (yPosition > pageHeight - 60) {
          addFooter(doc, pageCount, pageWidth);
          doc.addPage();
          pageCount++;
          addHeader(doc, pageWidth);
          yPosition = 40;
        }

        // Card da unidade
        doc.setDrawColor(...hexToRgb(CORES.primaria));
        doc.setLineWidth(1);
        doc.rect(12, yPosition - 2, pageWidth - 24, 6, "S");

        doc.setFillColor(...hexToRgb(CORES.primaria));
        doc.rect(12, yPosition - 2, 5, 6, "F");

        doc.setTextColor(...hexToRgb(CORES.primaria));
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(nomeUnidade, 20, yPosition + 2);
        yPosition += 8;

        // Cabeçalho da tabela
        doc.setFillColor(...hexToRgb(CORES.primaria));
        doc.setDrawColor(...hexToRgb(CORES.primaria));
        doc.setLineWidth(0.5);
        doc.rect(12, yPosition - 3.5, pageWidth - 24, 5, "F");

        doc.setTextColor(...hexToRgb(CORES.textoClaro));
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "bold");

        doc.text("Nome", 15, yPosition);
        doc.text("Setor", 65, yPosition);
        doc.text("Cargo", 100, yPosition);
        doc.text("Carga Horária", 140, yPosition);
        doc.text("Tipo", 172, yPosition);
        yPosition += 6;

        // Linhas da tabela
        doc.setTextColor(...hexToRgb(CORES.texto));
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);

        funcs.forEach((func, idx) => {
          // Calcular altura necessária para o nome com quebra de linhas
          const splitNome = doc.splitTextToSize(func.nome_completo, 50);
          const alturaLinhas = splitNome.length;
          const alturaLinha = 5 * Math.max(alturaLinhas, 1);

          if (yPosition + alturaLinha > pageHeight - 25) {
            addFooter(doc, pageCount, pageWidth);
            doc.addPage();
            pageCount++;
            addHeader(doc, pageWidth);
            yPosition = 40;
          }

          // Alternância de cor
          if (idx % 2 === 0) {
            doc.setFillColor(...hexToRgb(CORES.fundoCard));
          } else {
            doc.setFillColor(...hexToRgb(CORES.bordaLight));
          }
          doc.rect(12, yPosition - 3, pageWidth - 24, alturaLinha, "F");

          doc.setTextColor(...hexToRgb(CORES.texto));
          doc.text(splitNome, 15, yPosition, { maxWidth: 50 });
          
          const yMid = yPosition + (alturaLinha / 2) - 1.5;
          doc.text(getSetorLabel(func.setor), 65, yMid, { maxWidth: 33 });
          doc.text(func.cargo || "N/A", 100, yMid, { maxWidth: 38 });
          doc.text(`${func.carga_horaria_semanal}h`, 140, yMid, { maxWidth: 30 });
          doc.text(getTipoContratoLabel(func.tipo_contrato), 172, yMid, { maxWidth: 22 });

          yPosition += alturaLinha;
        });

        yPosition += 3;
      });

      addFooter(doc, pageCount, pageWidth);

      doc.save(`funcionarios_${format(new Date(), "yyyy-MM-dd")}.pdf`);
      toast.success("PDF exportado com sucesso!");
      setIsOpen(false);
    } catch (error) {
      toast.error("Erro ao exportar PDF");
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Exportar Funcionários PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Exportar Funcionários em PDF</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Este relatório será organizado por unidades de trabalho e incluirá informações de carga horária e tipo de contrato.
          </p>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleExport}
              disabled={isExporting}
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? "Exportando..." : "Exportar PDF"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}