// Gravação no banco analítico, comum à carga por arquivo (sincronizar.mjs) e à sincronização
// automática com o portal (sincronizar-portal.mjs).
import { DATASETS } from "../../src/lib/transparenciaDados.js";

export const TABELA = {
  receita: "receitas", despesa: "despesas", contrato: "contratos", licitacao: "licitacoes",
  aviso_licitacao: "avisos_licitacao", folha: "folha_pagamento", diaria: "diarias",
};

// Garante as regras do banco antes de gravar (datas invertidas no portal viram nulas).
function sanear(r) {
  const o = { ...r };
  if (o.data_fim && o.data_inicio && o.data_fim < o.data_inicio) o.data_fim = null;
  if (o.data_fim && o.data && TABELA_COM_FIM_DATA.has(o.tipo) && o.data_fim < o.data) o.data_fim = null;
  return o;
}
const TABELA_COM_FIM_DATA = new Set(["diaria"]);

/**
 * Grava (upsert pela chave) e registra a sincronização.
 * opcoes.substituir:      apaga antes os registros dos exercícios recebidos
 * opcoes.removerAusentes: apaga os registros de origem "portal" do mesmo escopo que não vieram nesta leitura
 * opcoes.escopo:          { exercicios: [..] } ou { todos: true } (conjuntos sem exercício, ex.: contratos)
 */
export async function gravar(pool, dataset, lista, opcoes = {}) {
  const { origem = "portal", substituir = false, removerAusentes = false, escopo, detalhes = {}, lidos = lista.length, aoProgredir } = opcoes;
  const def = DATASETS[dataset];
  const tabela = TABELA[dataset];
  const exercicios = [...new Set(lista.map((r) => r.exercicio))].sort();
  const colunas = [...new Set(["exercicio", ...def.campos.map((c) => c.key), "chave", "origem", "publicado"])];
  const cliente = await pool.connect();
  let syncId;
  try {
    syncId = (await cliente.query(
      "INSERT INTO sincronizacoes (dataset, exercicio, origem, detalhes) VALUES ($1, $2, $3, $4) RETURNING id",
      [dataset, exercicios.length === 1 ? exercicios[0] : null, origem, { ...detalhes, exercicios }],
    )).rows[0].id;

    await cliente.query("BEGIN");
    let removidos = 0;
    if (substituir && exercicios.length) {
      removidos += (await cliente.query(`DELETE FROM ${tabela} WHERE exercicio = ANY($1::int[])`, [exercicios])).rowCount;
    }
    let inseridos = 0, atualizados = 0;
    const LOTE = 400;
    const atualizar = colunas.filter((c) => !["chave", "publicado"].includes(c)).concat("dados_origem", "sincronizacao_id")
      .map((c) => `${c} = EXCLUDED.${c}`).join(", ");
    for (let i = 0; i < lista.length; i += LOTE) {
      const parte = lista.slice(i, i + LOTE).map(sanear);
      const valores = [], params = [];
      parte.forEach((r, j) => {
        const base = j * (colunas.length + 2);
        valores.push(`(${Array.from({ length: colunas.length + 2 }, (_, k) => `$${base + k + 1}`).join(",")})`);
        params.push(...colunas.map((c) => r[c] ?? (c === "publicado" ? true : c === "origem" ? origem : null)), JSON.stringify(r.dados_origem ?? r), syncId);
      });
      // Não sobrescreve "publicado": quem ocultou um registro no painel continua com ele oculto.
      const { rows } = await cliente.query(
        `INSERT INTO ${tabela} (${colunas.join(",")}, dados_origem, sincronizacao_id) VALUES ${valores.join(",")}
         ON CONFLICT (chave) DO UPDATE SET ${atualizar}
         RETURNING (xmax = 0) AS novo`, params);
      rows.forEach((r) => (r.novo ? inseridos++ : atualizados++));
      aoProgredir?.(Math.min(i + LOTE, lista.length), lista.length);
    }
    if (removerAusentes && escopo) {
      const filtro = escopo.todos ? "" : "AND exercicio = ANY($3::int[])";
      const p = escopo.todos ? [origem, syncId] : [origem, syncId, escopo.exercicios];
      removidos += (await cliente.query(`DELETE FROM ${tabela} WHERE origem = $1 AND sincronizacao_id IS DISTINCT FROM $2 ${filtro}`, p)).rowCount;
    }
    await cliente.query("COMMIT");
    await cliente.query(
      "UPDATE sincronizacoes SET status='concluida', concluido_em=now(), lidos=$2, inseridos=$3, atualizados=$4, ignorados=$5, detalhes = detalhes || $6 WHERE id=$1",
      [syncId, lidos, inseridos, atualizados, Math.max(0, lidos - lista.length), { removidos }]);
    return { syncId, inseridos, atualizados, removidos };
  } catch (err) {
    await cliente.query("ROLLBACK").catch(() => {});
    if (syncId) await cliente.query("UPDATE sincronizacoes SET status='falhou', concluido_em=now(), erro=$2 WHERE id=$1", [syncId, String(err.message).slice(0, 2000)]).catch(() => {});
    throw err;
  } finally {
    cliente.release();
  }
}
