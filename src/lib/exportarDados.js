import { base44 } from "@/api/base44Client";

const buscarTodos = async (entidade) => {
  let out = [], cursor;
  do {
    const p = await base44.entities[entidade].filter({}, { limit: 1000, cursor });
    out = out.concat(p.items);
    cursor = p.next_cursor;
    if (!p.has_more) break;
  } while (cursor);
  return out;
};

const esc = (v) => {
  if (v == null) return "";
  const s = Array.isArray(v) ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v);
  return '"' + s.replace(/"/g, '""') + '"';
};

const csv = (rows, cols) =>
  "\uFEFF" + cols.map((c) => c[0]).join(";") + "\n" +
  rows.map((r) => cols.map((c) => esc(typeof c[1] === "function" ? c[1](r) : r[c[1]])).join(";")).join("\n");

export async function gerarArquivos() {
  const nomes = ["Funcionario", "Veiculo", "ViagemVeiculo", "ManutencaoVeiculo", "Manifestacao", "UnidadeSaude", "EscalaSaude", "EscalaMotoristaGuarda", "ConfiguracaoTransparencia"];
  const d = {};
  for (const n of nomes) d[n] = await buscarTodos(n);
  const unid = Object.fromEntries(d.UnidadeSaude.map((u) => [u.id, u.nome]));
  const func = Object.fromEntries(d.Funcionario.map((f) => [f.id, f.nome_completo]));
  const veic = Object.fromEntries(d.Veiculo.map((v) => [v.id, `${v.placa} - ${v.modelo}`]));

  const tel = [];
  d.UnidadeSaude.forEach((u) => u.telefone && tel.push({ o: "Unidade de Saúde", n: u.nome, t: u.telefone }));
  d.ConfiguracaoTransparencia.forEach((c) => {
    if (c.contato_telefone_principal) tel.push({ o: "Secretaria", n: "Telefone principal", t: c.contato_telefone_principal });
    if (c.contato_telefone_ouvidoria) tel.push({ o: "Secretaria", n: "Ouvidoria", t: c.contato_telefone_ouvidoria });
    if (c.contato_email_principal) tel.push({ o: "Secretaria", n: "E-mail principal", t: c.contato_email_principal });
  });

  return {
    "funcionarios.csv": csv(d.Funcionario, [["Nome", "nome_completo"], ["Setor", "setor"], ["Cargo", "cargo"], ["Unidade", (r) => unid[r.unidade_id]], ["Carga Horária Semanal", "carga_horaria_semanal"], ["Vínculo", "tipo_contrato"], ["Registro Profissional", "registro_profissional"], ["Ativo", "ativo"]]),
    "frota_veiculos.csv": csv(d.Veiculo, [["Placa", "placa"], ["Modelo", "modelo"], ["Ano", "ano"], ["Tipo", "tipo"], ["Unidade", (r) => unid[r.unidade_vinculada_id]], ["KM Atual", "km_atual"], ["Status", "status"], ["Venc. Licenciamento", "data_vencimento_licenciamento"], ["Venc. Seguro", "data_vencimento_seguro"], ["Observações", "observacoes"]]),
    "frota_viagens.csv": csv(d.ViagemVeiculo, [["Data", "data"], ["Veículo", (r) => veic[r.veiculo_id]], ["Motorista", (r) => func[r.motorista_id]], ["KM Inicial", "km_inicial"], ["KM Final", "km_final"], ["KM Rodados", "km_rodados"], ["Litros", "litros_abastecidos"], ["Valor Abastecimento", "valor_abastecimento"], ["Destino", "destino"], ["Finalidade", "finalidade"], ["Observações", "observacoes"]]),
    "frota_manutencoes.csv": csv(d.ManutencaoVeiculo, [["Veículo", (r) => veic[r.veiculo_id]], ["Tipo", "tipo"], ["Status", "status"], ["Data Agendada", "data_agendada"], ["Data Conclusão", "data_conclusao"], ["KM", "km_veiculo"], ["Descrição", "descricao"], ["Oficina", "oficina"], ["Valor", "valor"], ["Peças", "pecas_trocadas"]]),
    "ouvidoria.csv": csv(d.Manifestacao, [["Protocolo", "protocolo"], ["Data", "created_date"], ["Tipo", "tipo"], ["Assunto", "assunto"], ["Descrição", "descricao"], ["Anônima", "anonima"], ["Nome", "nome_completo"], ["E-mail", "email"], ["Telefone", "telefone"], ["Status", "status"], ["Resposta", "resposta"], ["Data Resposta", "data_resposta"]]),
    "unidades_saude.csv": csv(d.UnidadeSaude, [["Nome", "nome"], ["Tipo", "tipo"], ["Endereço", "endereco"], ["Bairro", "bairro"], ["Telefone", "telefone"], ["Horário", "horario_funcionamento"], ["Serviços", "servicos_prestados"], ["Latitude", "latitude"], ["Longitude", "longitude"], ["Ativa", "ativa"]]),
    "telefones.csv": csv(tel, [["Origem", "o"], ["Nome", "n"], ["Telefone/Contato", "t"]]),
    "escalas_saude.csv": csv(d.EscalaSaude, [["Data", "data"], ["Profissional", (r) => func[r.funcionario_id]], ["Categoria", "categoria"], ["Especialidade", "especialidade"], ["Turno", "turno"], ["Entrada", "hora_entrada"], ["Saída", "hora_saida"], ["Unidade", (r) => unid[r.unidade_id]], ["Observações", "observacoes"]]),
    "escalas_motoristas_guardas.csv": csv(d.EscalaMotoristaGuarda, [["Data", "data"], ["Profissional", (r) => func[r.funcionario_id]], ["Tipo", "tipo"], ["Turno", "turno"], ["Entrada", "hora_entrada"], ["Saída", "hora_saida"], ["Unidade", (r) => unid[r.unidade_id]], ["Observações", "observacoes"]]),
  };
}

export function baixar(nome, conteudo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}