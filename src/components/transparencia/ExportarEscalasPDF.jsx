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
};

const turnoLabels = {
  manha: "Manhã", tarde: "Tarde", noite: "Noite",
  plantao_12h: "Plantão 12h", plantao_24h: "Plantão 24h",
};

const funcaoLabels = {
  enfermeiro: "Enfermeiro", medico: "Médico", tecnico_enfermagem: "Téc. de Enfermagem",
  motorista: "Motorista", guarda: "Guarda",
};

const hexToRgb = (hex) => {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? [parseInt(r[1], 16), parseInt(r[2], 16), parseInt(r[3], 16)] : [0, 0, 0];
};

export default function ExportarEscalasPDF({ escalas = [] }) {
  const [exportando, setExportando] = useState(false);

  const handleExport = async () => {
    if (exportando || escalas.length === 0) return;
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

      // Agrupar por unidade (igual ao portal)
      const grupos = {};
      escalas.forEach(e => {
        const key = e.unidade_id || "sem-unidade";
        if (!grupos[key]) grupos[key] = { unidade_nome: e.unidade_nome || "Unidade não cadastrada", escalas: [] };
        grupos[key].escalas.push(e);
      });
      const gruposOrdenados = Object.entries(grupos).sort((a, b) => a[1].unidade_nome.localeCompare(b[1].unidade_nome));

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
      doc.text("Escalas dos Profissionais", 12, 48);

      // Box resumo
      doc.setFillColor(...hexToRgb(CORES.primarioLight));
      doc.rect(12, 51, pageWidth - 24, 10, "F");
      doc.setTextColor(...hexToRgb(CORES.primaria));
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(`Total de escalas: ${escalas.length}`, 15, 57);
      doc.setTextColor(...hexToRgb(CORES.textoSecundario));
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.text(`Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm")}`, 80, 57);

      y = 68;

      gruposOrdenados.forEach(([unidadeId, grupo]) => {
        // Quebra de página
        if (y > pageHeight - 30) {
          addFooter(pageNum);
          doc.addPage();
          pageNum++;
          addHeader();
          y = 38;
        }

        // Barra da unidade
        doc.setFillColor(...hexToRgb(CORES.primaria));
        doc.rect(12, y - 2, 4, 6, "F");
        doc.setTextColor(...hexToRgb(CORES.primaria));
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        const nomeUnidade = doc.splitTextToSize(grupo.unidade_nome, pageWidth - 40);
        doc.text(nomeUnidade, 19, y + 2);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...hexToRgb(CORES.textoSecundario));
        doc.text(`${grupo.escalas.length} escala(s)`, pageWidth - 30, y + 2);
        y += 8;

        // Cabeçalho tabela
        doc.setFillColor(...hexToRgb(CORES.texto));
        doc.rect(12, y - 3.5, pageWidth - 24, 5, "F");
        doc.setTextColor(...hexToRgb(CORES.textoClaro));
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "bold");
        doc.text("Data", 15, y);
        doc.text("Profissional", 38, y);
        doc.text("Função", 100, y);
        doc.text("Horário", 135, y);
        doc.text("Turno", 165, y);
        y += 6;

        // Linhas
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);

        grupo.escalas.forEach((esc, idx) => {
          if (y > pageHeight - 22) {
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
          doc.rect(12, y - 3, pageWidth - 24, 5, "F");

          const dataFmt = esc.data ? format(new Date(esc.data + "T00:00:00"), "dd/MM/yyyy", { locale: ptBR }) : "—";
          const funcao = funcaoLabels[esc.categoria_key] || funcaoLabels[esc.categoria] || funcaoLabels[esc.tipo] || "—";

          doc.setTextColor(...hexToRgb(CORES.texto));
          doc.text(dataFmt, 15, y, { maxWidth: 22 });
          doc.text(doc.splitTextToSize(esc.funcionario_nome || "—", 60), 38, y, { maxWidth: 60 });
          doc.text(funcao, 100, y, { maxWidth: 33 });
          doc.text(`${esc.hora_entrada || "—"}–${esc.hora_saida || "—"}`, 135, y, { maxWidth: 28 });
          doc.setTextColor(...hexToRgb(CORES.textoSecundario));
          doc.text(turnoLabels[esc.turno] || esc.turno || "—", 165, y, { maxWidth: 28 });
          doc.setTextColor(...hexToRgb(CORES.texto));

          y += 5;
        });
        y += 5;
      });

      addFooter(pageNum);

      doc.save(`escalas_profissionais_${format(new Date(), "yyyy-MM-dd")}.pdf`);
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
      disabled={exportando || escalas.length === 0}
      className="flex items-center gap-2 h-10 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50"
    >
      {exportando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
      {exportando ? "Exportando..." : "Exportar PDF"}
    </Button>
  );
}