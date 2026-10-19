// Códigos usados na grade mensal de escalas (padrão da enfermagem)
export const CODIGOS = {
  D: { label: "Diurno", turno: "manha_tarde", hora_entrada: "07:00", hora_saida: "17:00", intervalo_inicio: "11:00", intervalo_fim: "13:00", desc: "07h às 17h (intervalo 11h–13h)", classe: "bg-sky-100 text-sky-800 border-sky-300" },
  PN: { label: "Plantão Noturno", turno: "noite", hora_entrada: "17:00", hora_saida: "07:00", desc: "17h às 07h do dia seguinte", classe: "bg-indigo-600 text-white border-indigo-700" },
  P: { label: "Plantão 24h", turno: "plantao_24h", hora_entrada: "07:00", hora_saida: "07:00", desc: "07h às 07h do dia seguinte", classe: "bg-rose-600 text-white border-rose-700" },
};

const TURNO_PARA_CODIGO = { manha_tarde: "D", noite: "PN", plantao_24h: "P", plantao_12h: "P12", manha: "M", tarde: "T" };

export const codigoDaEscala = (escala) => TURNO_PARA_CODIGO[escala.turno] || "?";

export const pertenceCategoria = (f, cat) => {
  const cargo = (f.cargo || "").toUpperCase();
  const tecnico = f.setor === "tecnico_enfermagem" || cargo.includes("TEC");
  if (cat === "medico") return f.setor === "medico" || cargo.includes("MEDIC") || cargo.includes("MÉDIC");
  if (cat === "tecnico_enfermagem") return tecnico;
  return f.setor === "enfermagem" && !tecnico;
};