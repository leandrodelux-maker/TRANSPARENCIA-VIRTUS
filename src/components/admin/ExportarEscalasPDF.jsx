import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ExportarEscalasPDF({ escalasSaude, escalasMotorista, funcionarios }) {
  const [exportando, setExportando] = useState(false);

  const getCategoriaLabel = (categoria) => {
    const labels = {
      enfermeiro: "Enfermeiro",
      medico: "Médico",
      tecnico_enfermagem: "Técnico de Enfermagem",
      motorista: "Motorista",
      guarda: "Guarda"
    };
    return labels[categoria] || categoria;
  };

  const getTurnoLabel = (turno) => {
    const labels = {
      manha: "Manhã",
      tarde: "Tarde",
      noite: "Noite",
      plantao_12h: "Plantão 12h",
      plantao_24h: "Plantão 24h"
    };
    return labels[turno] || turno;
  };

  const agruparPorMesECategoria = (escalas, isSaude) => {
    const agrupado = {};

    escalas.forEach(escala => {
      const data = new Date(escala.data);
      const mesAno = format(data, "MMMM/yyyy", { locale: ptBR });
      const categoria = isSaude ? escala.categoria : escala.tipo;

      if (!agrupado[mesAno]) {
        agrupado[mesAno] = {};
      }

      if (!agrupado[mesAno][categoria]) {
        agrupado[mesAno][categoria] = [];
      }

      agrupado[mesAno][categoria].push(escala);
    });

    return agrupado;
  };

  const exportarPDF = () => {
    try {
      setExportando(true);

      const doc = new jsPDF("p", "mm", "a4");
      let yPosition = 20;

      // Título
      doc.setFontSize(16);
      doc.text("ESCALAS DE TRABALHO - RELATÓRIO MENSAL", 15, yPosition);
      yPosition += 10;

      doc.setFontSize(10);
      doc.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy HH:mm")}`, 15, yPosition);
      yPosition += 10;

      // Escalas de Saúde
      const escalasSaudeAgrupadas = agruparPorMesECategoria(escalasSaude, true);

      if (Object.keys(escalasSaudeAgrupadas).length > 0) {
        doc.setFontSize(13);
        doc.text("PROFISSIONAIS DE SAÚDE", 15, yPosition);
        yPosition += 8;

        Object.entries(escalasSaudeAgrupadas).forEach(([mesAno, categorias]) => {
          doc.setFontSize(11);
          doc.text(`Período: ${mesAno.charAt(0).toUpperCase() + mesAno.slice(1)}`, 15, yPosition);
          yPosition += 7;

          Object.entries(categorias).forEach(([categoria, escalas]) => {
            const agrupadosPorFunc = {};
            escalas.forEach(escala => {
              const func = funcionarios.find(f => f.id === escala.funcionario_id);
              const nomeFunci = func?.nome_completo || "N/A";
              if (!agrupadosPorFunc[nomeFunci]) {
                agrupadosPorFunc[nomeFunci] = [];
              }
              agrupadosPorFunc[nomeFunci].push(escala);
            });

            doc.setFontSize(10);
            doc.text(`${getCategoriaLabel(categoria)}`, 20, yPosition);
            yPosition += 6;

            Object.entries(agrupadosPorFunc).forEach(([nomeFunci, escs]) => {
              doc.setFontSize(9);
              doc.text(`${nomeFunci}`, 25, yPosition);
              yPosition += 5;

              escs.forEach(esc => {
                doc.setFontSize(8);
                doc.text(
                  `  • ${format(new Date(esc.data), "dd/MM")} - ${getTurnoLabel(esc.turno)} (${esc.hora_entrada}-${esc.hora_saida})`,
                  28,
                  yPosition
                );
                yPosition += 4;

                if (yPosition > 280) {
                  doc.addPage();
                  yPosition = 20;
                }
              });
            });

            yPosition += 3;
          });

          yPosition += 5;
        });
      }

      // Escalas de Motoristas/Guardas
      const escalasMotoristaAgrupadas = agruparPorMesECategoria(escalasMotorista, false);

      if (Object.keys(escalasMotoristaAgrupadas).length > 0) {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(13);
        doc.text("MOTORISTAS E GUARDAS", 15, yPosition);
        yPosition += 8;

        Object.entries(escalasMotoristaAgrupadas).forEach(([mesAno, categorias]) => {
          doc.setFontSize(11);
          doc.text(`Período: ${mesAno.charAt(0).toUpperCase() + mesAno.slice(1)}`, 15, yPosition);
          yPosition += 7;

          Object.entries(categorias).forEach(([tipo, escalas]) => {
            const agrupadosPorFunc = {};
            escalas.forEach(escala => {
              const func = funcionarios.find(f => f.id === escala.funcionario_id);
              const nomeFunci = func?.nome_completo || "N/A";
              if (!agrupadosPorFunc[nomeFunci]) {
                agrupadosPorFunc[nomeFunci] = [];
              }
              agrupadosPorFunc[nomeFunci].push(escala);
            });

            doc.setFontSize(10);
            doc.text(`${getCategoriaLabel(tipo)}`, 20, yPosition);
            yPosition += 6;

            Object.entries(agrupadosPorFunc).forEach(([nomeFunci, escs]) => {
              doc.setFontSize(9);
              doc.text(`${nomeFunci}`, 25, yPosition);
              yPosition += 5;

              escs.forEach(esc => {
                doc.setFontSize(8);
                doc.text(
                  `  • ${format(new Date(esc.data), "dd/MM")} - ${getTurnoLabel(esc.turno)} (${esc.hora_entrada}-${esc.hora_saida})`,
                  28,
                  yPosition
                );
                yPosition += 4;

                if (yPosition > 280) {
                  doc.addPage();
                  yPosition = 20;
                }
              });
            });

            yPosition += 3;
          });

          yPosition += 5;
        });
      }

      // Salvar PDF
      doc.save(`escalas_${format(new Date(), "dd-MM-yyyy")}.pdf`);
      toast.success("PDF exportado com sucesso!");
    } catch (error) {
      toast.error("Erro ao exportar PDF");
      console.error(error);
    } finally {
      setExportando(false);
    }
  };

  return (
    <Button
      onClick={exportarPDF}
      disabled={exportando}
      variant="outline"
      className="flex items-center gap-2"
    >
      <Download className="w-4 h-4" />
      {exportando ? "Exportando..." : "Exportar PDF"}
    </Button>
  );
}