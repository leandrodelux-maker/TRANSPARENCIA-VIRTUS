import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { base44 } from "@/api/base44Client";

const COREES = {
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
  destaque: "#f0fdf4",
  vermelho: "#dc2626",
  vermelhoLight: "#fee2e2",
  amarelo: "#ca8a04",
  amareloLight: "#fef9c3",
  verde: "#15803d",
  verdeLight: "#dcfce7"
};

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [0, 0, 0];
};

const getFormaLabel = (forma) => {
  const labels = {
    comprimido: "Comprimido",
    capsula: "Cápsula",
    xarope: "Xarope",
    solucao: "Solução",
    pomada: "Pomada",
    creme: "Creme",
    injetavel: "Injetável",
    supositorio: "Supositório"
  };
  return labels[forma] || forma;
};

const getUnidadeLabel = (unidade) => {
  const labels = {
    comprimido: "Comp",
    capsula: "Cáp",
    frasco: "Frasco",
    bisnaga: "Bisnaga",
    ampola: "Ampola",
    unidade: "Un"
  };
  return labels[unidade] || unidade;
};

const getStatusEstoque = (med) => {
  if (med.estoque_atual === 0) return "zerado";
  if (med.estoque_atual <= (med.estoque_minimo || 0)) return "baixo";
  return "normal";
};

export default function ExportarMedicamentosPDFPremium({ config = {} }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const addHeader = (doc, pageWidth) => {
    const titulo = config.titulo_principal || "Portal de Transparência";
    const subtitulo = config.subtitulo || "Secretaria de Saúde de Moiporá - GO";

    doc.setFillColor(...hexToRgb(config.cor_fundo_topo || COREES.primaria));
    doc.rect(0, 0, pageWidth, 40, "F");

    doc.setDrawColor(...hexToRgb(COREES.primarioLight));
    doc.setLineWidth(2);
    doc.line(0, 40, pageWidth, 40);

    if (config.logo_url) {
      try {
        doc.addImage(config.logo_url, "PNG", 10, 6, 12, 12);
      } catch (e) {
        // Logo não conseguiu carregar
      }
    }

    doc.setTextColor(...hexToRgb(config.cor_texto_topo || COREES.textoClaro));
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(titulo, config.logo_url ? 28 : 10, 14);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...hexToRgb(config.cor_texto_topo || COREES.textoClaro));
    doc.text(subtitulo, config.logo_url ? 28 : 10, 22);

    doc.setFontSize(8);
    doc.setTextColor(...hexToRgb(config.cor_texto_topo || COREES.textoClaro));
    const dataAtual = format(new Date(), "dd/MM/yyyy HH:mm");
    const widthData = doc.getTextWidth(dataAtual);
    doc.text(dataAtual, pageWidth - widthData - 10, 14);
  };

  const addFooter = (doc, pageNum, pageWidth) => {
    const footerHeight = 18;
    const pageHeight = doc.internal.pageSize.height;
    const footerY = pageHeight - footerHeight;

    doc.setDrawColor(...hexToRgb(COREES.borda));
    doc.setLineWidth(0.5);
    doc.line(0, footerY, pageWidth, footerY);

    doc.setFillColor(...hexToRgb(COREES.fundo));
    doc.rect(0, footerY, pageWidth, footerHeight, "F");

    doc.setTextColor(...hexToRgb(COREES.textoSecundario));
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");

    const copyright = config.footer_texto_copyright || "© 2026 Prefeitura Municipal - Todos os direitos reservados.";
    doc.text(copyright, 10, pageHeight - 6);

    doc.setTextColor(...hexToRgb(COREES.textoSecundario));
    doc.text(`Página ${pageNum}`, pageWidth - 25, pageHeight - 6);
  };

  const renderSecao = (doc, titulo, corFundo, corTexto, medicamentos, pageWidth, pageHeight, yPosition, pageCount) => {
    // Verificar quebra de página
    if (yPosition > pageHeight - 60) {
      addFooter(doc, pageCount, pageWidth);
      doc.addPage();
      pageCount.val++;
      addHeader(doc, pageWidth);
      yPosition.val = 40;
    }

    // Card de seção
    doc.setDrawColor(...hexToRgb(corTexto));
    doc.setLineWidth(1);
    doc.rect(12, yPosition.val - 2, pageWidth - 24, 6, "S");

    doc.setFillColor(...hexToRgb(corTexto));
    doc.rect(12, yPosition.val - 2, 5, 6, "F");

    doc.setTextColor(...hexToRgb(corTexto));
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(`${titulo} (${medicamentos.length})`, 20, yPosition.val + 2);
    yPosition.val += 8;

    // Cabeçalho da tabela
    doc.setFillColor(...hexToRgb(corTexto));
    doc.setDrawColor(...hexToRgb(corTexto));
    doc.setLineWidth(0.5);
    doc.rect(12, yPosition.val - 3.5, pageWidth - 24, 5, "F");

    doc.setTextColor(...hexToRgb(COREES.textoClaro));
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");

    doc.text("Nome", 15, yPosition.val);
    doc.text("Princípio Ativo", 70, yPosition.val);
    doc.text("Dosagem", 110, yPosition.val);
    doc.text("Forma", 128, yPosition.val);
    doc.text("Estoque", 150, yPosition.val);
    doc.text("Mínimo", 168, yPosition.val);
    doc.text("Validade", 182, yPosition.val);
    yPosition.val += 6;

    // Linhas da tabela
    doc.setTextColor(...hexToRgb(COREES.texto));
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);

    medicamentos.forEach((med, idx) => {
      const splitNome = doc.splitTextToSize(med.nome || "N/A", 54);
      const alturaLinhas = splitNome.length;
      const alturaLinha = 5 * Math.max(alturaLinhas, 1);

      if (yPosition.val + alturaLinha > pageHeight - 25) {
        addFooter(doc, pageCount.val, pageWidth);
        doc.addPage();
        pageCount.val++;
        addHeader(doc, pageWidth);
        yPosition.val = 40;
      }

      // Alternância de cor
      if (idx % 2 === 0) {
        doc.setFillColor(...hexToRgb(COREES.fundoCard));
      } else {
        doc.setFillColor(...hexToRgb(COREES.bordaLight));
      }
      doc.rect(12, yPosition.val - 3, pageWidth - 24, alturaLinha, "F");

      doc.setTextColor(...hexToRgb(COREES.texto));
      doc.text(splitNome, 15, yPosition.val, { maxWidth: 54 });

      const yMid = yPosition.val + (alturaLinha / 2) - 1.5;
      doc.text(doc.splitTextToSize(med.principio_ativo || "-", 38), 70, yMid, { maxWidth: 38 });
      doc.text(med.dosagem || "-", 110, yMid, { maxWidth: 18 });
      doc.text(getFormaLabel(med.forma_farmaceutica), 128, yMid, { maxWidth: 20 });

      // Estoque com cor de status
      const status = getStatusEstoque(med);
      let corEstoque = COREES.texto;
      if (status === "zerado") corEstoque = COREES.vermelho;
      else if (status === "baixo") corEstoque = COREES.amarelo;
      else corEstoque = COREES.verde;

      doc.setTextColor(...hexToRgb(corEstoque));
      doc.setFont("helvetica", "bold");
      doc.text(`${med.estoque_atual} ${getUnidadeLabel(med.unidade_medida)}`, 150, yMid, { maxWidth: 18 });
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...hexToRgb(COREES.texto));

      doc.text(`${med.estoque_minimo || 0}`, 168, yMid, { maxWidth: 14 });
      doc.text(med.validade ? format(new Date(med.validade), "dd/MM/yyyy") : "-", 182, yMid, { maxWidth: 18 });

      yPosition.val += alturaLinha;
    });

    yPosition.val += 4;
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const medicamentos = await base44.entities.Medicamento.list("nome");
      const configData = await base44.entities.ConfiguracaoTransparencia.list();
      const confData = configData[0] || config;

      if (medicamentos.length === 0) {
        toast.error("Nenhum medicamento encontrado");
        return;
      }

      // Separar por status
      const zerados = medicamentos.filter(m => m.estoque_atual === 0);
      const baixos = medicamentos.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0));
      const normais = medicamentos.filter(m => m.estoque_atual > (m.estoque_minimo || 0));

      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const yPosition = { val: 40 };
      const pageCount = { val: 1 };

      addHeader(doc, pageWidth);

      // Título
      doc.setTextColor(...hexToRgb(COREES.texto));
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("RELAÇÃO DE ESTOQUE DA FARMÁCIA", 15, 50);

      // Box informações
      doc.setFillColor(...hexToRgb(COREES.primarioLight));
      doc.rect(15, 53, pageWidth - 30, 12, "F");

      doc.setTextColor(...hexToRgb(COREES.primaria));
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(`Total de Medicamentos: ${medicamentos.length}`, 18, 58);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(`Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}`, 18, 63);

      // Resumo por status
      doc.setTextColor(...hexToRgb(COREES.vermelho));
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.text(`Zerados: ${zerados.length}`, pageWidth - 70, 58);
      doc.setTextColor(...hexToRgb(COREES.amarelo));
      doc.text(`Baixos: ${baixos.length}`, pageWidth - 45, 58);
      doc.setTextColor(...hexToRgb(COREES.verde));
      doc.text(`Normais: ${normais.length}`, pageWidth - 25, 58);

      yPosition.val = 70;

      // Seção Zerados
      if (zerados.length > 0) {
        renderSecao(doc, "ESTOQUE ZERADO", COREES.vermelhoLight, COREES.vermelho, zerados, pageWidth, pageHeight, yPosition, pageCount);
      }

      // Seção Baixo
      if (baixos.length > 0) {
        renderSecao(doc, "ESTOQUE BAIXO", COREES.amareloLight, COREES.amarelo, baixos, pageWidth, pageHeight, yPosition, pageCount);
      }

      // Seção Normal
      if (normais.length > 0) {
        renderSecao(doc, "ESTOQUE NORMAL", COREES.verdeLight, COREES.verde, normais, pageWidth, pageHeight, yPosition, pageCount);
      }

      addFooter(doc, pageCount.val, pageWidth);

      doc.save(`estoque_farmacia_${format(new Date(), "yyyy-MM-dd")}.pdf`);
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
          Exportar Estoque PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Exportar Estoque da Farmácia em PDF</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Este relatório incluirá todos os medicamentos separados por status: zerado, baixo e normal, com informações de estoque atual, mínimo e validade.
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