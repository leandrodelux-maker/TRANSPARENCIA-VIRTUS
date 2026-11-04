-- =====================================================================
-- 002 · Servidores do FMS: folha de pagamento e diárias
-- Fonte: portal de Moiporá, órgão "FMS MOIPORÁ"
--   Folha:   cidadao/transparencia/servidores_sgp  (Nome, Cargo/Função, Lotação, Referência, Tipo, Proventos, Descontos)
--   Diárias: cidadao/transparencia/diarias_sgp     (Favorecido, Destino, Valor, Saída, Chegada, Motivo do Afastamento)
-- A relação de servidores e os servidores de férias são calculados a partir da folha (views abaixo).
-- =====================================================================

SET search_path TO "transparencia-base44", public;

ALTER TABLE sincronizacoes DROP CONSTRAINT IF EXISTS sincronizacoes_dataset_check;
ALTER TABLE sincronizacoes ADD CONSTRAINT sincronizacoes_dataset_check
  CHECK (dataset IN ('receita','despesa','contrato','licitacao','aviso_licitacao','folha','diaria','publicacao'));

CREATE TABLE IF NOT EXISTS folha_pagamento (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercicio        integer NOT NULL CHECK (exercicio BETWEEN 2000 AND 2100),
  data             date,            -- competência (1º dia do mês)
  favorecido       text NOT NULL,   -- nome do servidor
  cpf_cnpj         text,            -- CPF mascarado, quando houver
  cargo            text,
  lotacao          text,
  vinculo          text,
  tipo_folha       text,            -- Vencimentos, Férias, 13º...
  valor_bruto      numeric(14,2),   -- proventos
  valor_descontos  numeric(14,2),
  valor_liquido    numeric(14,2),
  observacao       text,
  chave            text NOT NULL UNIQUE,
  origem           text NOT NULL DEFAULT 'portal',
  publicado        boolean NOT NULL DEFAULT true,
  dados_origem     jsonb,
  sincronizacao_id bigint REFERENCES sincronizacoes(id) ON DELETE SET NULL,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS folha_competencia_idx ON folha_pagamento (exercicio, data);
CREATE INDEX IF NOT EXISTS folha_servidor_idx ON folha_pagamento (favorecido);

CREATE TABLE IF NOT EXISTS diarias (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  exercicio        integer NOT NULL CHECK (exercicio BETWEEN 2000 AND 2100),
  numero           text,            -- empenho
  favorecido       text NOT NULL,
  cargo            text,
  destino          text,
  data             date,            -- saída
  data_fim         date,            -- chegada
  descricao        text,            -- motivo do afastamento
  valor            numeric(14,2),
  observacao       text,
  chave            text NOT NULL UNIQUE,
  origem           text NOT NULL DEFAULT 'portal',
  publicado        boolean NOT NULL DEFAULT true,
  dados_origem     jsonb,
  sincronizacao_id bigint REFERENCES sincronizacoes(id) ON DELETE SET NULL,
  criado_em        timestamptz NOT NULL DEFAULT now(),
  atualizado_em    timestamptz NOT NULL DEFAULT now(),
  CHECK (data_fim IS NULL OR data IS NULL OR data_fim >= data)
);
CREATE INDEX IF NOT EXISTS diarias_exercicio_idx ON diarias (exercicio, data);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['folha_pagamento','diarias'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', t || '_atualizado_em', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION tg_atualizado_em()', t || '_atualizado_em', t);
  END LOOP;
END $$;

-- Relação nominal de servidores: última competência em que cada um aparece na folha.
CREATE OR REPLACE VIEW vw_servidores AS
SELECT DISTINCT ON (exercicio, favorecido, cargo)
       exercicio, favorecido AS nome, cargo, lotacao, vinculo, data AS ultima_competencia,
       sum(valor_bruto) FILTER (WHERE tipo_folha IS NULL OR tipo_folha ILIKE 'venc%')
         OVER (PARTITION BY exercicio, favorecido, cargo, data) AS proventos_competencia
FROM folha_pagamento
WHERE publicado
ORDER BY exercicio, favorecido, cargo, data DESC;

-- Servidores de férias: lançamentos da folha do tipo "Férias".
CREATE OR REPLACE VIEW vw_servidores_ferias AS
SELECT exercicio, data AS competencia, favorecido AS nome, cargo, lotacao, valor_bruto
FROM folha_pagamento
WHERE publicado AND tipo_folha ILIKE 'f_rias%';

-- Totais mensais da folha.
CREATE OR REPLACE VIEW vw_folha_mensal AS
SELECT exercicio, data AS competencia, count(DISTINCT favorecido) AS servidores,
       sum(valor_bruto) AS proventos, sum(valor_descontos) AS descontos, sum(valor_liquido) AS liquido
FROM folha_pagamento WHERE publicado
GROUP BY exercicio, data;
