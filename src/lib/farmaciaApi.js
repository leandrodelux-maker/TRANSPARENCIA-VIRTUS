const BASE = "https://farmacia.virtusgov.com.br/api/public/v1/municipios/farmagov-moipora/medicamentos";

export async function buscarMedicamentosFarmacia({ pagina = 1, porPagina = 100, busca, status } = {}) {
  const params = new URLSearchParams({ pagina, por_pagina: porPagina });
  if (busca) params.set("busca", busca);
  if (status && status !== "todos") params.set("status", status);
  const res = await fetch(`${BASE}?${params}`);
  if (!res.ok) throw new Error("Falha ao consultar a Farmácia Básica");
  return res.json();
}

export const STATUS_FARMACIA = {
  disponivel: { label: "Disponível", cls: "bg-green-50 text-green-700 border-green-200" },
  baixo: { label: "Estoque baixo", cls: "bg-orange-50 text-orange-700 border-orange-200" },
  indisponivel: { label: "Indisponível", cls: "bg-red-50 text-red-700 border-red-200" },
};