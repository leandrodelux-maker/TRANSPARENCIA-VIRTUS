import { base44 } from "@/api/base44Client";

/**
 * Registra uma ação no log de auditoria
 * 
 * @param {Object} params
 * @param {string} params.acao - Tipo de ação: "criar", "editar", "excluir", etc
 * @param {string} params.modulo - Módulo onde ocorreu a ação
 * @param {string} params.entidade - Nome da entidade afetada
 * @param {string} params.registro_id - ID do registro afetado
 * @param {string} params.registro_descricao - Descrição do registro
 * @param {Object} params.dados_anteriores - Dados antes da modificação (para edições)
 * @param {Object} params.dados_novos - Dados após a modificação
 * @param {string} params.detalhes - Detalhes adicionais da ação
 */
export async function registrarAuditoria({
  acao,
  modulo,
  entidade,
  registro_id,
  registro_descricao,
  dados_anteriores = null,
  dados_novos = null,
  detalhes = null,
}) {
  try {
    const user = await base44.auth.me();
    
    await base44.entities.LogAuditoria.create({
      usuario_email: user.email,
      usuario_nome: user.full_name,
      acao,
      modulo,
      entidade,
      registro_id,
      registro_descricao,
      dados_anteriores,
      dados_novos,
      detalhes,
    });
  } catch (error) {
    console.error("Erro ao registrar auditoria:", error);
  }
}