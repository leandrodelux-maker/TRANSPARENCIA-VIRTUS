import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/admin/ui/Gaveta";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { format, parse } from "date-fns";
import { ptBR } from "date-fns/locale";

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

export default function ExportarEscalasPDFPremium({ escalasSaude, escalasMotorista, funcionarios, unidades = [], config = {} }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mesAno, setMesAno] = useState(format(new Date(), "yyyy-MM"));
  const [categoria, setCategoria] = useState("todas");
  const [tipo, setTipo] = useState("saude");
  const [exportando, setExportando] = useState(false);

  const getCategoriaLabel = (cat) => {
    const labels = {
      enfermeiro: "Enfermeiro",
      medico: "Médico",
      tecnico_enfermagem: "Técnico de Enfermagem",
      motorista: "Motorista",
      guarda: "Guarda"
    };
    return labels[cat] || cat;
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

  const filterEscalas = () => {
    let escalas = tipo === "saude" ? escalasSaude : escalasMotorista;
    const [year, month] = mesAno.split("-");

    escalas = escalas.filter(e => {
      const data = new Date(e.data);
      return data.getFullYear() === parseInt(year) && data.getMonth() === parseInt(month) - 1;
    });

    if (categoria !== "todas") {
      const field = tipo === "saude" ? "categoria" : "tipo";
      escalas = escalas.filter(e => e[field] === categoria);
    }

    return escalas;
  };

  const agruparPorFuncionario = (escalas) => {
    const agrupado = {};
    escalas.forEach(escala => {
      const func = funcionarios.find(f => f.id === escala.funcionario_id);
      const nomeFunci = func?.nome_completo || "N/A";
      if (!agrupado[nomeFunci]) {
        agrupado[nomeFunci] = [];
      }
      agrupado[nomeFunci].push(escala);
    });
    return Object.entries(agrupado).sort((a, b) => a[0].localeCompare(b[0]));
  };

  const addHeader = (doc, pageWidth) => {
    const titulo = config.titulo_principal || "Portal de Transparência";
    const subtitulo = config.subtitulo || "Secretaria de Saúde de Moiporá - GO";

    // Gradiente simulado com retângulos
    doc.setFillColor(...hexToRgb(config.cor_fundo_topo || CORES.primaria));
    doc.rect(0, 0, pageWidth, 40, "F");

    // Linha decorativa
    doc.setDrawColor(...hexToRgb(CORES.primarioLight));
    doc.setLineWidth(2);
    doc.line(0, 40, pageWidth, 40);

    // Logo (se houver)
    if (config.logo_url) {
      try {
        doc.addImage(config.logo_url, "PNG", 10, 6, 12, 12);
      } catch (e) {
        // Logo não conseguiu carregar
      }
    }

    // Textos com melhor tipografia
    doc.setTextColor(...hexToRgb(config.cor_texto_topo || CORES.textoClaro));
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(titulo, config.logo_url ? 28 : 10, 14);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...hexToRgb(config.cor_texto_topo || CORES.textoClaro));
    doc.text(subtitulo, config.logo_url ? 28 : 10, 22);

    // Data e hora à direita
    doc.setFontSize(8);
    doc.setTextColor(...hexToRgb(config.cor_texto_topo || CORES.textoClaro));
    const dataAtual = format(new Date(), "dd/MM/yyyy HH:mm");
    const widthData = doc.getTextWidth(dataAtual);
    doc.text(dataAtual, pageWidth - widthData - 10, 14);
  };

  const addFooter = (doc, pageNum, totalPages, pageWidth) => {
    const footerHeight = 18;
    const pageHeight = doc.internal.pageSize.height;
    const footerY = pageHeight - footerHeight;

    // Linha decorativa superior
    doc.setDrawColor(...hexToRgb(CORES.borda));
    doc.setLineWidth(0.5);
    doc.line(0, footerY, pageWidth, footerY);

    // Fundo do footer sutil
    doc.setFillColor(...hexToRgb(CORES.fundo));
    doc.rect(0, footerY, pageWidth, footerHeight, "F");

    // Texto do footer
    doc.setTextColor(...hexToRgb(CORES.textoSecundario));
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");

    const copyright = config.footer_texto_copyright || "© 2026 Prefeitura Municipal - Todos os direitos reservados.";
    doc.text(copyright, 10, pageHeight - 6);

    // Número da página
    doc.setTextColor(...hexToRgb(CORES.textoSecundario));
    doc.text(`Página ${pageNum} de ${totalPages}`, pageWidth - 25, pageHeight - 6);
  };

  const exportarPDF = () => {
    try {
      setExportando(true);
      const escalas = filterEscalas();

      if (escalas.length === 0) {
        toast.error("Nenhuma escala encontrada para os filtros selecionados");
        return;
      }

      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      let yPosition = 40;
      let pageCount = 1;

      const dadosPorFunc = agruparPorFuncionario(escalas);

      // Adiciona header da primeira página
      addHeader(doc, pageWidth);

      // Título premium da seção
      doc.setTextColor(...hexToRgb(CORES.texto));
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("ESCALAS DE TRABALHO", 15, 50);

      // Box de informações
      doc.setFillColor(...hexToRgb(CORES.primarioLight));
      doc.rect(15, 53, pageWidth - 30, 18, "F");

      doc.setTextColor(...hexToRgb(CORES.primaria));
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      
      const [year, month] = mesAno.split("-");
      const mesNome = format(parse(`${year}-${month}-01`, "yyyy-MM-dd", new Date()), "MMMM/yyyy", { locale: ptBR });
      const mesFormatado = mesNome.charAt(0).toUpperCase() + mesNome.slice(1);
      
      doc.text(`Período: ${mesFormatado}`, 18, 58);
      
      if (categoria !== "todas") {
        doc.text(`Categoria: ${getCategoriaLabel(categoria)}`, 18, 64);
      } else {
        doc.text(`Todas as Categorias`, 18, 64);
      }

      yPosition = 75;

      // Dados das escalas por funcionário
      dadosPorFunc.forEach(([nomeFunci, escs]) => {
        // Verificar se precisa de nova página
        if (yPosition > pageHeight - 45) {
          addFooter(doc, pageCount, 1, pageWidth);
          doc.addPage();
          pageCount++;
          addHeader(doc, pageWidth);
          yPosition = 40;
        }

        // Obter dados do funcionário
        const func = funcionarios.find(f => f.nome_completo === nomeFunci);

        // Card premium do funcionário
        doc.setDrawColor(...hexToRgb(CORES.primaria));
        doc.setLineWidth(1);
        doc.rect(12, yPosition - 2, pageWidth - 24, 6, "S");

        doc.setFillColor(...hexToRgb(CORES.primaria));
        doc.rect(12, yPosition - 2, 5, 6, "F");

        doc.setTextColor(...hexToRgb(CORES.primaria));
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(nomeFunci, 20, yPosition + 2);
        yPosition += 10;

        // Informações do funcionário em layout grid
        if (func) {
          // Fundo subtle para informações
          doc.setFillColor(...hexToRgb(CORES.fundoCard));
          doc.setDrawColor(...hexToRgb(CORES.borda));
          doc.setLineWidth(0.3);
          doc.rect(12, yPosition - 2, pageWidth - 24, 16, "S");

          doc.setTextColor(...hexToRgb(CORES.textoSecundario));
          doc.setFontSize(7);
          doc.setFont("helvetica", "normal");

          // Coluna 1
          let y = yPosition + 1;
          if (func.setor) {
            doc.setFont("helvetica", "bold");
            doc.setTextColor(...hexToRgb(CORES.texto));
            doc.text("Setor", 15, y);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(...hexToRgb(CORES.textoSecundario));
            doc.text(func.setor.charAt(0).toUpperCase() + func.setor.slice(1).replace(/_/g, " "), 15, y + 3);
            y += 6;
          }
          if (func.carga_horaria_semanal) {
            doc.setFont("helvetica", "bold");
            doc.setTextColor(...hexToRgb(CORES.texto));
            doc.text("Carga Horária", 15, y);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(...hexToRgb(CORES.textoSecundario));
            doc.text(`${func.carga_horaria_semanal}h/semana`, 15, y + 3);
          }

          // Coluna 2
          y = yPosition + 1;
          if (func.cargo) {
            doc.setFont("helvetica", "bold");
            doc.setTextColor(...hexToRgb(CORES.texto));
            doc.text("Cargo", pageWidth / 2 + 5, y);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(...hexToRgb(CORES.textoSecundario));
            doc.text(func.cargo, pageWidth / 2 + 5, y + 3);
            y += 6;
          }
          if (func.tipo_contrato) {
            doc.setFont("helvetica", "bold");
            doc.setTextColor(...hexToRgb(CORES.texto));
            doc.text("Contrato", pageWidth / 2 + 5, y);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(...hexToRgb(CORES.textoSecundario));
            doc.text(func.tipo_contrato.charAt(0).toUpperCase() + func.tipo_contrato.slice(1), pageWidth / 2 + 5, y + 3);
          }

          yPosition += 18;
        }
        yPosition += 3;

        // Tabela com escalas estilizada
        const xPositions = { data: 15, turno: 32, horario: 60, unidade: 100 };

        // Cabeçalho da tabela
        doc.setFillColor(...hexToRgb(CORES.primaria));
        doc.setDrawColor(...hexToRgb(CORES.primaria));
        doc.setLineWidth(0.5);
        doc.rect(12, yPosition - 3.5, pageWidth - 24, 5, "F");

        doc.setTextColor(...hexToRgb(CORES.textoClaro));
        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");

        doc.text("Data", xPositions.data, yPosition);
        doc.text("Turno", xPositions.turno, yPosition);
        doc.text("Horário", xPositions.horario, yPosition);
        doc.text("Local", xPositions.unidade, yPosition);
        yPosition += 6;

        // Linhas da tabela
        doc.setTextColor(...hexToRgb(CORES.texto));
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);

        escs.forEach((esc, idx) => {
          if (yPosition > pageHeight - 25) {
            addFooter(doc, pageCount, 1, pageWidth);
            doc.addPage();
            pageCount++;
            addHeader(doc, pageWidth);
            yPosition = 40;
          }

          // Alternância de cor de fundo com subtle
          if (idx % 2 === 0) {
            doc.setFillColor(...hexToRgb(CORES.fundoCard));
          } else {
            doc.setFillColor(...hexToRgb(CORES.bordaLight));
          }
          doc.rect(12, yPosition - 3, pageWidth - 24, 5, "F");

          const dataFormatada = format(new Date(esc.data), "dd/MM");
          const turno = getTurnoLabel(esc.turno);
          const horario = `${esc.hora_entrada}-${esc.hora_saida}`;
          const unidade = unidades.find(u => u.id === esc.unidade_id);
          const localNome = unidade?.nome || "N/A";

          doc.setTextColor(...hexToRgb(CORES.texto));
          doc.text(dataFormatada, xPositions.data, yPosition);
          doc.text(turno, xPositions.turno, yPosition);
          doc.text(horario, xPositions.horario, yPosition);
          doc.text(localNome, xPositions.unidade, yPosition, { maxWidth: 40 });

          yPosition += 5;
        });

        yPosition += 3;
      });

      addFooter(doc, pageCount, 1, pageWidth);

      const nomeArquivo = `escalas_${tipo === "saude" ? "saude" : "motoristas"}_${mesAno}${categoria !== "todas" ? `_${categoria}` : ""}.pdf`;
      doc.save(nomeArquivo);
      toast.success("PDF exportado com sucesso!");
      setDialogOpen(false);
    } catch (error) {
      toast.error("Erro ao exportar PDF");
      console.error(error);
    } finally {
      setExportando(false);
    }
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ] : [0, 0, 0];
  };

  const getCategorias = () => {
    if (tipo === "saude") {
      return ["enfermeiro", "medico", "tecnico_enfermagem"];
    } else {
      return ["motorista", "guarda"];
    }
  };

  const getMesesDisponiveis = () => {
    const escalas = tipo === "saude" ? escalasSaude : escalasMotorista;
    const meses = new Set();
    escalas.forEach(e => {
      const data = new Date(e.data);
      meses.add(format(data, "yyyy-MM"));
    });
    return Array.from(meses).sort().reverse();
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Exportar PDF Premium
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Exportar Escalas em PDF</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label>Tipo de Escala</Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="saude">Profissionais de Saúde</SelectItem>
                <SelectItem value="motorista">Motoristas/Guardas</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Período (Mês/Ano)</Label>
            <Select value={mesAno} onValueChange={setMesAno}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {getMesesDisponiveis().map(mes => (
                  <SelectItem key={mes} value={mes}>
                    {format(parse(mes + "-01", "yyyy-MM-dd", new Date()), "MMMM/yyyy", { locale: ptBR })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Categoria</Label>
            <Select value={categoria} onValueChange={setCategoria}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as Categorias</SelectItem>
                {getCategorias().map(cat => (
                  <SelectItem key={cat} value={cat}>
                    {getCategoriaLabel(cat)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={exportarPDF}
              disabled={exportando}
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              {exportando ? "Exportando..." : "Exportar PDF"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}