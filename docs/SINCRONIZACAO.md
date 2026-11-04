# Sincronização do Portal da Transparência do FMS

Os dados do Fundo Municipal de Saúde são copiados automaticamente do
[Portal de Acesso à Informação de Moiporá](https://acessoainformacao.moipora.go.gov.br) para o banco
analítico (PostgreSQL 17+, schema `transparencia-base44`). Ninguém precisa exportar planilhas.

## Como funciona

O portal (NucleoGov/SIGEP) carrega as tabelas pela própria API (`POST /api`, parâmetro `multi_request`).
O script `scripts/banco/sincronizar-portal.mjs` abre a página do portal num navegador do Firecrawl e, de
dentro dele, repete essas consultas com o órgão **6 = FMS MOIPORÁ**, em páginas de 500 registros.
É o mesmo modelo do painel legis-luxe.

| Conjunto | Consulta no portal | Período | Tabela |
|---|---|---|---|
| `despesa` | `despesas_sgp/listar` | ano | `despesas` |
| `receita` | `receitas_sgp/listar` | mês a mês | `receitas` |
| `folha` | `servidores_sgp/listar` | mês a mês | `folha_pagamento` |
| `diaria` | `diarias_sgp/listar` | ano | `diarias` |
| `contrato` | `contratos_sgp/listar` | todos os anos | `contratos` |
| `licitacao` | `licitacoes_sgp/listar` | todos os anos | `licitacoes` e `avisos_licitacao` |

Cada execução grava pela chave do registro (não duplica), apaga o que saiu do portal no mesmo período
e fica registrada em `sincronizacoes`. Registros ocultados no painel continuam ocultos.
Servidores e Servidores de Férias são calculados a partir da folha (`vw_servidores`, `vw_servidores_ferias`).

## Agendamento (GitHub Actions)

`.github/workflows/sync-transparencia.yml` roda todo dia às 03:20 (Brasília). Na primeira quinzena de
janeiro também relê o ano anterior. Para rodar na hora: aba **Actions › Sincronizar Transparência do FMS ›
Run workflow** (escolha o conjunto e o ano) ou `gh workflow run sync-transparencia.yml -f conjunto=todos`.

Configuração em **Settings › Secrets and variables › Actions**:

| Tipo | Nome | Valor |
|---|---|---|
| Secret | `FIRECRAWL_API_KEY` | Chave da API do Firecrawl |
| Secret | `TRANSPARENCIA_DATABASE_URL` | String de conexão do banco analítico |
| Variable | `TRANSPARENCIA_PGSCHEMA` | `transparencia-base44` |
| Variable | `TRANSPARENCIA_PGSSLMODE` | `require`, ou `disable` enquanto o servidor não tiver SSL |

Enquanto `TRANSPARENCIA_PGSCHEMA` não existir, o agendamento fica parado.
O banco precisa aceitar conexões vindas da internet (os robôs do GitHub não têm IP fixo).

## Rodar no computador

Com o `.env` preenchido e o Firecrawl CLI autenticado (`firecrawl login`), não precisa da chave:

```
npm run db:migrar                         # aplica migrações pendentes
npm run db:portal -- todos 2026           # sincroniza tudo de 2026
npm run db:portal -- despesa 2025         # um conjunto e um ano
npm run db:portal -- folha 2026 --simular # lê o portal e salva uma amostra, sem gravar
```

A carga manual por arquivo (`npm run db:sync -- <conjunto> <arquivo>`) continua disponível para
corrigir algum período, mas não é necessária no dia a dia.
