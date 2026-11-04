-- =====================================================================
-- 001 · Banco analítico do Portal da Transparência do FMS de Moiporá
-- PostgreSQL 17+ · schema "transparencia-base44"
--
-- As tabelas espelham os conjuntos de src/lib/transparenciaFMS.js.
-- A coluna "chave" usa a mesma regra de chaveRegistro() do site, para que a
-- importação pelo painel e a sincronização não gravem o mesmo registro duas vezes.
-- =====================================================================

SET search_path TO "transparencia-base44", public;

-- Controle das migrações aplicadas
CREATE TABLE IF NOT EXISTS schema_migrations (
  versao      text PRIMARY KEY,
  aplicado_em timestamptz NOT NULL DEFAULT now()
);

-- Cada execução da sincronização (ou importação) fica registrada aqui.
CREATE TABLE IF NOT EXISTS sincronizacoes (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dataset      text NOT NULL CHECK (dataset IN ('receita','despesa','contrato','licitacao','aviso_licitacao','publicacao')),
  exercicio    integer,
  origem       text NOT NULL DEFAULT 'portal',          -- portal | csv | painel | base44
  status       text NOT NULL DEFAULT 'executando' CHECK (status IN ('executando','concluida','falhou')),
  iniciado_em  timestamptz NOT NULL DEFAULT now(),
  concluido_em timestamptz,
  lidos        integer NOT NULL DEFAULT 0,
  inseridos    integer NOT NULL DEFAULT 0,
  atualizados  integer NOT NULL DEFAULT 0,
  ignorados    integer NOT NULL DEFAULT 0,
  erro         text,
  detalhes     jsonb
);
CREATE INDEX IF NOT EXISTS sincronizacoes_dataset_idx ON sincronizacoes (dataset, iniciado_em DESC);

-- Atualiza "atualizado_em" em qualquer UPDATE
CREATE OR REPLACE FUNCTION tg_atualizado_em() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.atualizado_em := now();
  RETURN NEW;
END $$;

-- ---------------------------------------------------------------------
-- Receitas
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS receitas (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercicio        integer NOT NULL CHECK (exercicio BETWEEN 2000 AND 2100),
  data             date,
  categoria        text,            -- natureza da receita
  descricao        text,
  fonte_recurso    text,
  valor_previsto   numeric(16,2),
  valor_realizado  numeric(16,2),
  observacao       text,
  chave            text NOT NULL UNIQUE,
  origem           text NOT NULL DEFAULT 'portal',
  publicado        boolean NOT NULL DEFAULT true,
  dados_origem     jsonb,            -- linha original lida na fonte
  sincronizacao_id bigint REFERENCES sincronizacoes(id) ON DELETE SET NULL,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS receitas_exercicio_data_idx ON receitas (exercicio, data);

-- ---------------------------------------------------------------------
-- Despesas (empenhos)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS despesas (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercicio        integer NOT NULL CHECK (exercicio BETWEEN 2000 AND 2100),
  numero           text,            -- nº do empenho
  data             date,
  favorecido       text,
  cpf_cnpj         text,
  descricao        text,
  categoria        text,            -- elemento / classificação
  fonte_recurso    text,
  valor_empenhado  numeric(16,2),
  valor_liquidado  numeric(16,2),
  valor_pago       numeric(16,2),
  processo         text,
  observacao       text,
  chave            text NOT NULL UNIQUE,
  origem           text NOT NULL DEFAULT 'portal',
  publicado        boolean NOT NULL DEFAULT true,
  dados_origem     jsonb,
  sincronizacao_id bigint REFERENCES sincronizacoes(id) ON DELETE SET NULL,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS despesas_exercicio_data_idx ON despesas (exercicio, data);
CREATE INDEX IF NOT EXISTS despesas_favorecido_idx ON despesas (exercicio, favorecido);

-- ---------------------------------------------------------------------
-- Contratos
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contratos (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercicio        integer NOT NULL CHECK (exercicio BETWEEN 2000 AND 2100),
  numero           text,
  favorecido       text,            -- contratado
  cpf_cnpj         text,
  descricao        text,            -- objeto
  valor            numeric(16,2),
  data             date,            -- assinatura
  data_inicio      date,
  data_fim         date,
  processo         text,
  situacao         text,
  link             text,
  arquivo_url      text,
  arquivo_nome     text,
  observacao       text,
  chave            text NOT NULL UNIQUE,
  origem           text NOT NULL DEFAULT 'portal',
  publicado        boolean NOT NULL DEFAULT true,
  dados_origem     jsonb,
  sincronizacao_id bigint REFERENCES sincronizacoes(id) ON DELETE SET NULL,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now(),
  CHECK (data_fim IS NULL OR data_inicio IS NULL OR data_fim >= data_inicio)
);
CREATE INDEX IF NOT EXISTS contratos_exercicio_idx ON contratos (exercicio);
CREATE INDEX IF NOT EXISTS contratos_vigencia_idx ON contratos (data_fim);

-- ---------------------------------------------------------------------
-- Licitações
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS licitacoes (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercicio        integer NOT NULL CHECK (exercicio BETWEEN 2000 AND 2100),
  numero           text,
  modalidade       text,
  descricao        text,            -- objeto
  data             date,            -- abertura
  valor            numeric(16,2),   -- estimado / homologado
  situacao         text,
  favorecido       text,            -- vencedor
  processo         text,
  link             text,
  arquivo_url      text,
  arquivo_nome     text,
  observacao       text,
  chave            text NOT NULL UNIQUE,
  origem           text NOT NULL DEFAULT 'portal',
  publicado        boolean NOT NULL DEFAULT true,
  dados_origem     jsonb,
  sincronizacao_id bigint REFERENCES sincronizacoes(id) ON DELETE SET NULL,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS licitacoes_exercicio_idx ON licitacoes (exercicio, data);

-- ---------------------------------------------------------------------
-- Avisos de licitação
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avisos_licitacao (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercicio        integer NOT NULL CHECK (exercicio BETWEEN 2000 AND 2100),
  numero           text,
  modalidade       text,
  descricao        text,
  data             date,            -- publicação
  data_inicio      date,            -- sessão pública
  valor            numeric(16,2),
  situacao         text,
  processo         text,
  link             text,
  arquivo_url      text,
  arquivo_nome     text,
  observacao       text,
  chave            text NOT NULL UNIQUE,
  origem           text NOT NULL DEFAULT 'portal',
  publicado        boolean NOT NULL DEFAULT true,
  dados_origem     jsonb,
  sincronizacao_id bigint REFERENCES sincronizacoes(id) ON DELETE SET NULL,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS avisos_sessao_idx ON avisos_licitacao (data_inicio);

-- ---------------------------------------------------------------------
-- Publicações (planos, relatórios, listas de espera, Conselho de Saúde)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS publicacoes (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item             text NOT NULL,   -- slug de src/lib/transparenciaCatalogo.js
  titulo           text NOT NULL,
  numero           text,
  exercicio        integer,
  periodo          text,
  data_publicacao  date,
  descricao        text,
  arquivo_url      text,
  arquivo_nome     text,
  link             text,
  destaque         boolean NOT NULL DEFAULT false,
  publicado        boolean NOT NULL DEFAULT true,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS publicacoes_item_idx ON publicacoes (item, data_publicacao DESC);

-- Triggers de atualizado_em
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['receitas','despesas','contratos','licitacoes','avisos_licitacao','publicacoes'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', t || '_atualizado_em', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION tg_atualizado_em()', t || '_atualizado_em', t);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------
-- Visões usadas pelo portal
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_resumo_anual AS
SELECT e.exercicio,
       COALESCE(r.previsto, 0)   AS receita_prevista,
       COALESCE(r.arrecadado, 0) AS receita_arrecadada,
       COALESCE(d.empenhado, 0)  AS despesa_empenhada,
       COALESCE(d.liquidado, 0)  AS despesa_liquidada,
       COALESCE(d.pago, 0)       AS despesa_paga,
       GREATEST(r.atualizado, d.atualizado) AS atualizado_em
FROM (SELECT exercicio FROM receitas UNION SELECT exercicio FROM despesas) e
LEFT JOIN (SELECT exercicio, sum(valor_previsto) previsto, sum(valor_realizado) arrecadado, max(atualizado_em) atualizado
           FROM receitas WHERE publicado GROUP BY exercicio) r USING (exercicio)
LEFT JOIN (SELECT exercicio, sum(valor_empenhado) empenhado, sum(valor_liquidado) liquidado, sum(valor_pago) pago, max(atualizado_em) atualizado
           FROM despesas WHERE publicado GROUP BY exercicio) d USING (exercicio);

CREATE OR REPLACE VIEW vw_execucao_mensal AS
SELECT exercicio, extract(month FROM data)::int AS mes,
       sum(valor_empenhado) AS empenhado, sum(valor_liquidado) AS liquidado, sum(valor_pago) AS pago
FROM despesas WHERE publicado AND data IS NOT NULL
GROUP BY exercicio, extract(month FROM data);

CREATE OR REPLACE VIEW vw_ultima_sincronizacao AS
SELECT DISTINCT ON (dataset) dataset, exercicio, status, concluido_em, lidos, inseridos, atualizados, erro
FROM sincronizacoes ORDER BY dataset, iniciado_em DESC;

INSERT INTO schema_migrations (versao) VALUES ('001_fms') ON CONFLICT DO NOTHING;
