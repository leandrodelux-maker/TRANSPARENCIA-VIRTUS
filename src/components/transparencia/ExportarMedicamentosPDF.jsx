import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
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
  vermelho: "#dc2626",
  vermelhoLight: "#fee2e2",
  amarelo: "#ca8a04",
  amareloLight: "#fef9c3",
  verde: "#15803d",
  verdeLight: "#dcfce7",
};

const hexToRgb = (hex) => {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? [parseInt(r[1], 16), parseInt(r[2], 16), parseInt(r[3], 16)] : [0, 0, 0];
};

const formaLabels = {
  comprimido: "Comprimido", capsula: "Cápsula", xarope: "Xarope", solucao: "Solução",
  pomada: "Pomada", creme: "Creme", injetavel: "Injetável", supositorio: "Supositório",
};

const getStatus = (med) => {
  if (med.estoque_atual === 0) return "zerado";
  if (med.estoque_atual <= (med.estoque_minimo || 0)) return "baixo";
  return "normal";
};

export default function ExportarMedicamentosPDF({ medicamentos = [] }) {
  const [exportando, setExportando] = useState(false);

  const handleExport = async () => {
    if (exportando || medicamentos.length === 0) return;
    setExportando(true);
    try {
      let config = {};
      try {
        const configs = await base44.entities.ConfiguracaoTransparencia.list();
        config = configs[0] || {};
      } catch (e) { /* usa defaults */ }

      const titulo = config.titulo_principal || "Portal de Transparência";
      const subtitulo = config.subtitulo || "Secretaria de Saúde de Moiporá - GO";
      const corTopo = config.cor_fundo_topo || CORES.primaria;
      const corTextoTopo = config.cor_texto_topo || CORES.textoClaro;
      const copyright = config.footer_texto_copyright || "© 2026 Prefeitura Municipal - Todos os direitos reservados.";

      const zerados = medicamentos.filter(m => m.estoque_atual === 0);
      const baixos = medicamentos.filter(m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0));
      const normais = medicamentos.filter(m => m.estoque_atual > (m.estoque_minimo || 0));

      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;

      const addHeader = () => {
        doc.setFillColor(...hexToRgb(corTopo));
        doc.rect(0, 0, pageWidth, 38, "F");
        doc.setDrawColor(...hexToRgb(CORES.primarioLight));
        doc.setLineWidth(2);
        doc.line(0, 38, pageWidth, 38);

        if (config.logo_url) {
          try { doc.addImage(config.logo_url, "PNG", 10, 6, 12, 12); } catch (e) { /* */ }
        }

        doc.setTextColor(...hexToRgb(corTextoTopo));
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(titulo, config.logo_url ? 28 : 12, 14);

        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.text(subtitulo, config.logo_url ? 28 : 12, 22);

        doc.setFontSize(8);
        const dataAtual = format(new Date(), "dd/MM/yyyy HH:mm");
        doc.text(dataAtual, pageWidth - doc.getTextWidth(dataAtual) - 10, 14);
      };

      const addFooter = (pageNum) => {
        const footerY = pageHeight - 16;
        doc.setDrawColor(...hexToRgb(CORES.borda));
        doc.setLineWidth(0.5);
        doc.line(0, footerY, pageWidth, footerY);
        doc.setFillColor(...hexToRgb(CORES.fundo));
        doc.rect(0, footerY, pageWidth, 16, "F");
        doc.setTextColor(...hexToRgb(CORES.textoSecundario));
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(copyright, 10, pageHeight - 6);
        doc.text(`Página ${pageNum}`, pageWidth - 22, pageHeight - 6);
      };

      let y = 38;
      let pageNum = 1;

      addHeader();

      // Título
      doc.setTextColor(...hexToRgb(CORES.texto));
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("Medicamentos da Farmácia Básica", 12, 48);

      // Box resumo
      doc.setFillColor(...hexToRgb(CORES.primarioLight));
      doc.rect(12, 51, pageWidth - 24, 14, "F");
      doc.setTextColor(...hexToRgb(CORES.primaria));
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(`Total: ${medicamentos.length}`, 15, 57);
      doc.setTextColor(...hexToRgb(CORES.verde));
      doc.text(`Disponíveis: ${normais.length}`, 60, 57);
      doc.setTextColor(...hexToRgb(CORES.amarelo));
      doc.text(`Baixo: ${baixos.length}`, 95, 57);
      doc.setTextColor(...hexToRgb(CORES.vermelho));
      doc.text(`Zerado: ${zerados.length}`, 125, 57);
      doc.setTextColor(...hexToRgb(CORES.textoSecundario));
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.text(`Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}`, 15, 62);

      y = 70;

      const renderSecao = (tituloSecao, cor, lista) => {
        if (lista.length === 0) return;

        if (y > pageHeight - 30) {
          addFooter(pageNum);
          doc.addPage();
          pageNum++;
          addHeader();
          y = 38;
        }

        // Barra de seção
        doc.setFillColor(...hexToRgb(cor));
        doc.rect(12, y - 2, 4, 6, "F");
        doc.setTextColor(...hexToRgb(cor));
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(`${tituloSecao} (${lista.length})`, 19, y + 2);
        y += 8;

        // Cabeçalho tabela
        doc.setFillColor(...hexToRgb(CORES.texto));
        doc.rect(12, y - 3.5, pageWidth - 24, 5, "F");
        doc.setTextColor(...hexToRgb(CORES.textoClaro));
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "bold");
        doc.text("Medicamento", 15, y);
        doc.text("Princípio Ativo", 75, y);
        doc.text("Forma", 115, y);
        doc.text("Dosagem", 132, y);
        doc.text("Estoque", 150, y);
        doc.text("Mínimo", 168, y);
        doc.text("Validade", 182, y);
        y += 6;

        // Linhas
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);

        lista.forEach((med, idx) => {
          const splitNome = doc.splitTextToSize(med.nome || "N/A", 58);
          const altura = 5 * Math.max(splitNome.length, 1);

          if (y + altura > pageHeight - 22) {
            addFooter(pageNum);
            doc.addPage();
            pageNum++;
            addHeader();
            y = 38;
          }

          if (idx % 2 === 0) {
            doc.setFillColor(...hexToRgb(CORES.fundoCard));
          } else {
            doc.setFillColor(...hexToRgb(CORES.bordaLight));
          }
          doc.rect(12, y - 3, pageWidth - 24, altura, "F");

          doc.setTextColor(...hexToRgb(CORES.texto));
          doc.text(splitNome, 15, y, { maxWidth: 58 });

          const yMid = y + altura / 2 - 1.5;
          doc.text(doc.splitTextToSize(med.principio_ativo || "—", 38), 75, yMid, { maxWidth: 38 });
          doc.text(formaLabels[med.forma_farmaceutica] || med.forma_farmaceutica || "—", 115, yMid, { maxWidth: 16 });
          doc.text(med.dosagem || "—", 132, yMid, { maxWidth: 16 });

          const status = getStatus(med);
          const corEstoque = status === "zerado" ? CORES.vermelho : status === "baixo" ? CORES.amarelo : CORES.verde;
          doc.setTextColor(...hexToRgb(corEstoque));
          doc.setFont("helvetica", "bold");
          doc.text(String(med.estoque_atual ?? 0), 150, yMid, { maxWidth: 16 });
          doc.setFont("helvetica", "normal");
          doc.setTextColor(...hexToRgb(CORES.texto));
          doc.text(String(med.estoque_minimo ?? 0), 168, yMid, { maxWidth: 14 });
          doc.text(med.validade ? format(new Date(med.validade), "dd/MM/yyyy") : "—", 182, yMid, { maxWidth: 18 });

          y += altura;
        });
        y += 5;
      };

      renderSecao("ESTOQUE ZERADO", CORES.vermelho, zerados);
      renderSecao("ESTOQUE BAIXO", CORES.amarelo, baixos);
      renderSecao("ESTOQUE NORMAL", CORES.verde, normais);

      addFooter(pageNum);

      doc.save(`medicamentos_farmacia_${format(new Date(), "yyyy-MM-dd")}.pdf`);
      toast.success("PDF exportado com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao exportar PDF");
    } finally {
      setExportando(false);
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={exportando || medicamentos.length === 0}
      className="flex items-center gap-2 h-10 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50"
    >
      {exportando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
      {exportando ? "Exportando..." : "Exportar PDF"}
    </Button>
  );
}