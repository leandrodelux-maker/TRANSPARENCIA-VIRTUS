// Consulta pública do banco analítico do Portal da Transparência do FMS (PostgreSQL 17+).
// Só leitura e só registros publicados. As credenciais ficam nos secrets do app no base44:
//   TRANSPARENCIA_DATABASE_URL_LEITURA (recomendado: usuário só de leitura)
//   ou TRANSPARENCIA_DATABASE_URL
//   TRANSPARENCIA_PGSCHEMA (padrão "transparencia-base44"), TRANSPARENCIA_PGSSLMODE (require | disable)
//
// Corpo: { acao: "registros", conjunto: "despesa", exercicio: 2026 }
//        { acao: "anos", conjunto: "despesa" }
//        { acao: "situacao" }  -> última sincronização de cada conjunto
import pg from "npm:pg@8.13.1";

// Datas como "AAAA-MM-DD" e valores numéricos como número (o site espera esse formato).
pg.types.setTypeParser(1082, (v: string) => v);
pg.types.setTypeParser(1700, (v: string) => (v == null ? null : Number(v)));

const TABELAS: Record<string, string> = {
  receita: "receitas", despesa: "despesas", contrato: "contratos", licitacao: "licitacoes",
  aviso_licitacao: "avisos_licitacao", folha: "folha_pagamento", diaria: "diarias",
};

// Colunas devolvidas por conjunto (nunca "dados_origem", que guarda a linha bruta do portal).
const COMUNS = ["id", "exercicio", "data", "chave", "observacao", "atualizado_em"];
const COLUNAS: Record<string, string[]> = {
  receita: ["categoria", "descricao", "fonte_recurso", "valor_previsto", "valor_realizado"],
  despesa: ["numero", "favorecido", "cpf_cnpj", "descricao", "categoria", "fonte_recurso", "valor_empenhado", "valor_liquidado", "valor_pago", "processo"],
  contrato: ["numero", "favorecido", "cpf_cnpj", "descricao", "valor", "data_inicio", "data_fim", "processo", "situacao", "link", "arquivo_url", "arquivo_nome"],
  licitacao: ["numero", "modalidade", "descricao", "valor", "situacao", "favorecido", "processo", "link", "arquivo_url", "arquivo_nome"],
  aviso_licitacao: ["numero", "modalidade", "descricao", "data_inicio", "valor", "situacao", "processo", "link", "arquivo_url", "arquivo_nome"],
  folha: ["favorecido", "cpf_cnpj", "cargo", "lotacao", "vinculo", "tipo_folha", "valor_bruto", "valor_descontos", "valor_liquido"],
  diaria: ["numero", "favorecido", "cargo", "destino", "data_fim", "descricao", "valor"],
};

const env = (k: string) => Deno.env.get(k) || "";
const SCHEMA = env("TRANSPARENCIA_PGSCHEMA") || "transparencia-base44";
const URL_BANCO = env("TRANSPARENCIA_DATABASE_URL_LEITURA") || env("TRANSPARENCIA_DATABASE_URL");
const SSL = (env("TRANSPARENCIA_PGSSLMODE") || "require") === "disable" ? false : { rejectUnauthorized: env("TRANSPARENCIA_PGSSLMODE") === "verify-full" };
const ident = (s: string) => `"${s.replace(/"/g, '""')}"`;

// Uma conexão por requisição, sempre encerrada no fim. O runtime do base44 pausa o processo entre
// requisições: conexões guardadas num pool morrem nesse intervalo e o erro delas derruba o worker.
async function consultar(sql: string, params: unknown[] = []) {
  for (let tentativa = 1; ; tentativa++) {
    const cliente = new pg.Client({
      connectionString: URL_BANCO.replace(/[?&]sslmode=[^&]*/, ""),
      ssl: SSL, connectionTimeoutMillis: 8000, query_timeout: 20000,
      options: `-c search_path=${ident(SCHEMA)},public -c statement_timeout=20000 -c default_transaction_read_only=on`,
    });
    cliente.on("error", (e: Error) => console.error("consultarTransparencia (conexão):", e.message)); // não deixa o erro derrubar o worker
    try {
      await cliente.connect();
      return await cliente.query(sql, params);
    } catch (e) {
      if (tentativa >= 2) throw e;
      console.error("consultarTransparencia: nova tentativa após", (e as Error).message);
    } finally {
      cliente.end().catch(() => {});
    }
  }
}
const banco = () => ({ query: consultar });

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const responder = (dados: unknown, status = 200, cache = 0) =>
  Response.json(dados, { status, headers: { ...CORS, ...(cache ? { "Cache-Control": `public, max-age=${cache}` } : {}) } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (!URL_BANCO) return responder({ error: "Banco analítico não configurado (TRANSPARENCIA_DATABASE_URL)." }, 503);
  try {
    const corpo = await req.json().catch(() => ({}));
    const acao = String(corpo.acao || "registros");

    if (acao === "situacao") {
      const { rows } = await banco().query("SELECT dataset, exercicio, status, concluido_em, lidos FROM vw_ultima_sincronizacao");
      return responder({ sincronizacoes: rows }, 200, 300);
    }

    const conjunto = String(corpo.conjunto || "");
    const tabela = TABELAS[conjunto];
    if (!tabela) return responder({ error: "Conjunto inválido." }, 400);

    if (acao === "anos") {
      const { rows } = await banco().query(`SELECT DISTINCT exercicio FROM ${tabela} WHERE publicado ORDER BY 1 DESC`);
      return responder({ anos: rows.map((r) => r.exercicio) }, 200, 600);
    }

    if (acao === "registros") {
      const exercicio = Number(corpo.exercicio);
      if (!Number.isInteger(exercicio) || exercicio < 2000 || exercicio > 2100) return responder({ error: "Exercício inválido." }, 400);
      const colunas = [...COMUNS, ...COLUNAS[conjunto]].map(ident).join(", ");
      const { rows } = await banco().query(
        `SELECT ${colunas} FROM ${tabela} WHERE publicado AND exercicio = $1 ORDER BY data DESC NULLS LAST, id DESC LIMIT 20000`,
        [exercicio],
      );
      const registros = rows.map((r) => ({ ...r, id: `pg-${conjunto}-${r.id}`, tipo: conjunto, origem: "portal", publicado: true }));
      return responder({ conjunto, exercicio, total: registros.length, registros }, 200, 300);
    }

    return responder({ error: "Ação inválida." }, 400);
  } catch (e) {
    console.error("consultarTransparencia:", e);
    return responder({ error: "Falha ao consultar o banco analítico." }, 500);
  }
});
