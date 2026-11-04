// Cria (ou renova a senha de) o usuário só de leitura usado pela função consultarTransparencia do site.
// Permissão: apenas SELECT nas tabelas e views do schema, inclusive nas que forem criadas depois.
// A senha é gerada aqui e gravada no .env (fora do Git) como TRANSPARENCIA_DATABASE_URL_LEITURA.
// Uso: node scripts/banco/criar-leitor.mjs [nome_do_usuario]
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { conectar, configuracao, q, SCHEMA } from "./conexao.mjs";

const usuario = process.argv[2] || process.env.TRANSPARENCIA_PGUSER_LEITURA || "transparencia_leitura";
if (!/^[a-z_][a-z0-9_]{2,40}$/.test(usuario)) throw new Error("Nome de usuário inválido.");
const senha = randomBytes(24).toString("base64url");

const pool = await conectar();
try {
  const dono = (await pool.query("select current_user as u")).rows[0].u;
  const existe = (await pool.query("select 1 from pg_roles where rolname = $1", [usuario])).rowCount > 0;
  const lit = (await pool.query("select quote_literal($1) as s", [senha])).rows[0].s;
  await pool.query(`${existe ? "ALTER" : "CREATE"} ROLE ${q(usuario)} LOGIN PASSWORD ${lit} NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT CONNECTION LIMIT 20`);
  const banco = (await pool.query("select current_database() as d")).rows[0].d;
  for (const sql of [
    `REVOKE ALL ON DATABASE ${q(banco)} FROM ${q(usuario)}`,
    `GRANT CONNECT ON DATABASE ${q(banco)} TO ${q(usuario)}`,
    `REVOKE CREATE ON SCHEMA public FROM ${q(usuario)}`,
    `GRANT USAGE ON SCHEMA ${q(SCHEMA)} TO ${q(usuario)}`,
    `GRANT SELECT ON ALL TABLES IN SCHEMA ${q(SCHEMA)} TO ${q(usuario)}`,
    `ALTER DEFAULT PRIVILEGES FOR ROLE ${q(dono)} IN SCHEMA ${q(SCHEMA)} GRANT SELECT ON TABLES TO ${q(usuario)}`,
    `ALTER ROLE ${q(usuario)} SET default_transaction_read_only = on`,
    `ALTER ROLE ${q(usuario)} SET search_path = ${q(SCHEMA)}, public`,
  ]) await pool.query(sql);
  console.log(`✓ Usuário "${usuario}" ${existe ? "atualizado" : "criado"} com permissão só de leitura em "${SCHEMA}".`);

  // Monta a string de conexão do leitor a partir da conexão principal.
  const cfg = configuracao();
  const base = cfg.connectionString ? new URL(cfg.connectionString) : new URL(`postgres://x@${cfg.host}:${cfg.port}/${cfg.database}`);
  base.username = encodeURIComponent(usuario);
  base.password = encodeURIComponent(senha);
  if (process.env.TRANSPARENCIA_PGSSLMODE) base.searchParams.set("sslmode", process.env.TRANSPARENCIA_PGSSLMODE);
  const novas = {
    TRANSPARENCIA_PGUSER_LEITURA: usuario,
    TRANSPARENCIA_PGPASSWORD_LEITURA: senha,
    TRANSPARENCIA_DATABASE_URL_LEITURA: base.toString(),
  };
  let env = readFileSync(".env", "utf8");
  for (const [k, v] of Object.entries(novas)) {
    const linha = `${k}="${v}"`;
    env = new RegExp(`^${k}=.*$`, "m").test(env) ? env.replace(new RegExp(`^${k}=.*$`, "m"), linha) : `${env.trimEnd()}\n${linha}\n`;
  }
  writeFileSync(".env", env);
  console.log("✓ Credenciais gravadas no .env (TRANSPARENCIA_DATABASE_URL_LEITURA). Copie esse valor para os secrets do base44.");
} finally {
  await pool.end();
}
