import React from "react";
import jsPDF from "jspdf";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { codigoDaEscala } from "@/lib/codigosEscala";

const MESES = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"];

export default function ExportarGradePDF({ grupos, dias, mapa, categoriaLabel, unidadeNome, ano, mes }) {
  const gerar = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const W = 297;
    doc.setDrawColor(0); doc.rect(70, 10, 157, 30);
    doc.setFont("helvetica", "normal"); doc.setFontSize(12);
    doc.text("Estado de Goiás", W / 2, 18, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(13);
    doc.text("PREFEITURA MUNICIPAL DE MOIPORÁ", W / 2, 25, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    doc.text("Poder Executivo", W / 2, 31, { align: "center" });
    doc.text("Secretaria Municipal de Saúde", W / 2, 37, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(`ESCALA DE ${MESES[mes - 1]} DE ${ano} - ${categoriaLabel.toUpperCase()}`, W / 2, 47, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    doc.text(unidadeNome || "", W / 2, 53, { align: "center" });

    const x0 = 8, nomeW = 38, catW = 28, rowH = 11, headH = 8;
    const cw = (W - 16 - nomeW - catW) / dias.length;
    let y = 57;
    const fds = (d) => d.dow === 0 || d.dow === 6;
    const cell = (x, yy, w, h, fill) => { if (fill) { doc.setFillColor(150, 150, 150); doc.rect(x, yy, w, h, "FD"); } else doc.rect(x, yy, w, h); };

    grupos.filter(g => g.profissionais.length).forEach((g) => {
    if (y + headH + rowH + 8 > 185) { doc.addPage(); y = 15; }
    doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.text(g.titulo.toUpperCase(), x0, y + 4); y += 6;
    doc.setFont("helvetica", "normal"); doc.setFontSize(7);
    cell(x0, y, nomeW, headH); doc.text("Profissionais", x0 + nomeW / 2, y + 5, { align: "center" });
    cell(x0 + nomeW, y, catW, headH); doc.text("Categoria / Registro", x0 + nomeW + catW / 2, y + 5, { align: "center" });
    dias.forEach((d, i) => { const x = x0 + nomeW + catW + i * cw; cell(x, y, cw, headH, fds(d)); doc.text(String(d.n), x + cw / 2, y + 5, { align: "center" }); });
    y += headH;

    g.profissionais.forEach((f) => {
      if (y + rowH > 185) { doc.addPage(); y = 15; }
      doc.setFont("helvetica", "bold"); doc.setFontSize(6.5);
      cell(x0, y, nomeW, rowH);
      doc.text(doc.splitTextToSize(f.nome_completo, nomeW - 2).slice(0, 3), x0 + nomeW / 2, y + 3.5, { align: "center" });
      cell(x0 + nomeW, y, catW, rowH);
      doc.text(doc.splitTextToSize(`${f.cargo || ""}${f.registro_profissional ? "\nNº " + f.registro_profissional : ""}`, catW - 2).slice(0, 3), x0 + nomeW + catW / 2, y + 3.5, { align: "center" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.5);
      dias.forEach((d, i) => {
        const x = x0 + nomeW + catW + i * cw;
        cell(x, y, cw, rowH, fds(d));
        const e = mapa[`${f.id}|${d.chave}`];
        if (e) doc.text(codigoDaEscala(e), x + cw / 2, y + rowH / 2 + 1, { align: "center" });
      });
      y += rowH;
    });
    y += 5;
    });

    y = Math.min(y + 8, 182);
    doc.setFontSize(7);
    doc.text("D = Diurno 07h às 17h   |   PN = Plantão Noturno 17h às 07h do dia seguinte   |   P = Plantão 24h 07h às 07h do dia seguinte", x0, y);
    doc.line(W / 2 - 35, 193, W / 2 + 35, 193);
    doc.text("Responsável Técnico", W / 2, 197, { align: "center" });
    doc.text("Rua 15 de Julho, 01, Centro, Moiporá-GO, CEP 76135-000  |  Telefone: (64) 3686-1210  |  E-mail: smsmoipora@hotmail.com", W / 2, 202, { align: "center" });
    doc.save(`escala-${categoriaLabel.toLowerCase().replace(/\s+/g, "-")}-${ano}-${String(mes).padStart(2, "0")}.pdf`);
  };

  return (
    <Button variant="outline" onClick={gerar} disabled={!grupos.some(g => g.profissionais.length)}>
      <FileDown className="w-4 h-4 mr-2" /> Exportar PDF ({categoriaLabel})
    </Button>
  );
}