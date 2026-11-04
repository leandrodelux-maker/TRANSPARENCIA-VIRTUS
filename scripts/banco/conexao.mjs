// Conexão com o banco analítico (PostgreSQL 17+), lida do .env.
// Uso exclusivo em scripts e no servidor: nunca importe isto no código do site.
import "dotenv/config";
import pg from "pg";

const e = process.env;
export const SCHEMA = e.TRANSPARENCIA_PGSCHEMA || "transparencia-base44";
export const q = (nome) => `"${String(nome).replace(/"/g, '""')}"`;

export function configuracao() {
  const ssl = (e.TRANSPARENCIA_PGSSLMODE || "require") === "disable"
    ? false
    : { rejectUnauthorized: e.TRANSPARENCIA_PGSSLMODE === "verify-full" };
  if (e.TRANSPARENCIA_DATABASE_URL) {
    return { connectionString: e.TRANSPARENCIA_DATABASE_URL.replace(/[?&]sslmode=[^&]*/, ""), ssl, max: Number(e.TRANSPARENCIA_PG_POOL_MAX) || 5 };
  }
  return {
    host: e.TRANSPARENCIA_PGHOST, port: Number(e.TRANSPARENCIA_PGPORT) || 5432, database: e.TRANSPARENCIA_PGDATABASE,
    user: e.TRANSPARENCIA_PGUSER, password: e.TRANSPARENCIA_PGPASSWORD, ssl, max: Number(e.TRANSPARENCIA_PG_POOL_MAX) || 5,
  };
}

export async function conectar() {
  // search_path enviado na abertura da conexão (o nome do schema tem hífen, por isso as aspas).
  const options = `-c search_path=${q(SCHEMA).replace(/ /g, "\ ")},public`;
  const pool = new pg.Pool({ ...configuracao(), options, connectionTimeoutMillis: 15000 });
  const { rows } = await pool.query("select current_setting('server_version_num')::int as v");
  const minimo = Number(e.TRANSPARENCIA_PG_MIN_VERSION) || 170000;
  if (rows[0].v < minimo) { await pool.end(); throw new Error(`PostgreSQL ${rows[0].v} abaixo do mínimo ${minimo}.`); }
  return pool;
}
