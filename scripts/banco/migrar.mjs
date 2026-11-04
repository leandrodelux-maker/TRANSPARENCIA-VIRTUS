// Aplica, em ordem, as migrações de banco-transparencia/migrations ainda não aplicadas.
// Uso: npm run db:migrar
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { conectar, q, SCHEMA } from "./conexao.mjs";

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../banco-transparencia/migrations");
const pool = await conectar();
try {
  const existe = await pool.query("select to_regclass($1) is not null as ok", [`${q(SCHEMA)}.schema_migrations`]);
  const aplicadas = new Set(existe.rows[0].ok ? (await pool.query("select versao from schema_migrations")).rows.map((r) => r.versao) : []);
  const arquivos = (await readdir(pasta)).filter((f) => f.endsWith(".sql")).sort();
  for (const arq of arquivos) {
    const versao = arq.replace(/\.sql$/, "");
    if (aplicadas.has(versao)) { console.log(`· ${versao} (já aplicada)`); continue; }
    const sql = await readFile(path.join(pasta, arq), "utf8");
    const c = await pool.connect();
    try {
      await c.query("BEGIN");
      await c.query(sql);
      await c.query("INSERT INTO schema_migrations (versao) VALUES ($1) ON CONFLICT DO NOTHING", [versao]);
      await c.query("COMMIT");
      console.log(`✓ ${versao}`);
    } catch (err) {
      await c.query("ROLLBACK");
      throw new Error(`${versao}: ${err.message}`);
    } finally { c.release(); }
  }
  const t = await pool.query("select table_name, table_type from information_schema.tables where table_schema=$1 order by 2,1", [SCHEMA]);
  console.log(`\nSchema "${SCHEMA}": ${t.rows.map((r) => `${r.table_name}${r.table_type === "VIEW" ? " (view)" : ""}`).join(", ")}`);
} finally { await pool.end(); }
