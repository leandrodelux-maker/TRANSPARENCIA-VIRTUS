// Jornadas de trabalho dos demais funcionários
export const JORNADAS = {
  "40h": { label: "40h semanais (8h/dia, seg a sex)", horas: 40 },
  "30h": { label: "30h semanais (6h/dia, seg a sex)", horas: 30 },
  "20h_diario": { label: "20h semanais (meio período todos os dias)", horas: 20 },
  "20h_2dias": { label: "20h semanais (2 dias e meio)", horas: 20 },
};

export const jornadaDe = (f) => f.regime_jornada || (f.carga_horaria_semanal === 30 ? "30h" : f.carga_horaria_semanal === 20 ? "20h_diario" : "40h");

export const CODIGOS_GERAL = {
  D: { label: "Integral", hora_entrada: "07:00", hora_saida: "17:00", intervalo_inicio: "11:00", intervalo_fim: "13:00", desc: "07h às 17h (intervalo 11h–13h)", classe: "bg-sky-100 text-sky-800 border-sky-300" },
  "6H": { label: "6 horas", hora_entrada: "07:00", hora_saida: "13:00", desc: "07h às 13h", classe: "bg-teal-100 text-teal-800 border-teal-300" },
  M: { label: "Manhã", hora_entrada: "07:00", hora_saida: "11:00", desc: "07h às 11h", classe: "bg-amber-100 text-amber-800 border-amber-300" },
  T: { label: "Tarde", hora_entrada: "13:00", hora_saida: "17:00", desc: "13h às 17h", classe: "bg-orange-100 text-orange-800 border-orange-300" },
};

// Código padrão para um dia da semana (1=seg..5=sex) conforme a jornada
export const codigoPadrao = (jornada, dow) => {
  if (dow === 0 || dow === 6) return null;
  if (jornada === "40h") return "D";
  if (jornada === "30h") return "6H";
  if (jornada === "20h_diario") return "M";
  return dow === 1 || dow === 2 ? "D" : dow === 3 ? "M" : null;
};

export const SETORES_SAUDE = ["enfermagem", "medico", "tecnico_enfermagem"];