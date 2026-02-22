import { base44 } from "@/api/base44Client";

/**
 * Registra uma ação de auditoria no sistema
 * @param {Object} params - Parâmetros da auditoria
 * @param {string} params.acao - Tipo de ação: criar, editar, excluir, aprovar, rejeitar, ativar, desativar
 * @param {string} params.modulo - Módulo onde a ação foi realizada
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
  registro_id = "",
  registro_descricao = "",
  dados_anteriores = null,
  dados_novos = null,
  detalhes = ""
}) {
  try {
    console.log("🔍 Tentando registrar auditoria:", { acao, modulo, entidade, registro_descricao });
    
    const user = await base44.auth.me();
    
    if (!user) {
      console.warn("⚠️ Usuário não autenticado. Auditoria não registrada.");
      return;
    }

    const logData = {
      usuario_email: user.email,
      usuario_nome: user.full_name || user.email,
      acao,
      modulo,
      entidade,
      registro_id,
      registro_descricao,
      dados_anteriores,
      dados_novos,
      detalhes
    };

    console.log("📝 Criando log de auditoria:", logData);
    const result = await base44.entities.LogAuditoria.create(logData);
    console.log("✅ Log de auditoria criado com sucesso:", result.id);
  } catch (error) {
    console.error("❌ Erro ao registrar auditoria:", error);
    // Não lançar erro para não interromper a operação principal
  }
}

/**
 * Mapeia nome da entidade para o módulo correspondente
 */
export function getModuloFromEntidade(entidade) {
  const mapa = {
    UnidadeSaude: "unidades",
    Funcionario: "funcionarios",
    Veiculo: "veiculos",
    ViagemVeiculo: "viagens",
    FinalidadeViagem: "finalidades",
    ManutencaoVeiculo: "manutencoes",
    EscalaSaude: "escalas",
    EscalaMotoristaGuarda: "escalas",
    Medicamento: "medicamentos",
    MovimentacaoMedicamento: "movimentacoes",
    User: "usuarios",
    PerfilUsuario: "perfis",
    Manifestacao: "ouvidoria",
    PaginaConteudo: "paginas"
  };
  return mapa[entidade] || "sistema";
}