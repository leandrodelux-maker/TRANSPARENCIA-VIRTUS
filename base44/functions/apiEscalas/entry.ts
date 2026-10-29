import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

async function listarTodos(entity, query) {
  const out = [];
  let cursor;
  do {
    const page = await entity.filter(query, { sort: 'data', limit: 500, cursor });
    out.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return out;
}

export default async function(req) {
  try {
    const key = req.headers.get('x-api-key');
    const esperado = secrets.get('ESCALAS_API_KEY');
    if (!key || !esperado || key !== esperado) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const inicio = body.data_inicio || url.searchParams.get('data_inicio');
    const fim = body.data_fim || url.searchParams.get('data_fim');
    const re = /^\d{4}-\d{2}-\d{2}$/;
    if (!re.test(inicio || '') || !re.test(fim || '')) {
      return Response.json({ error: 'data_inicio e data_fim são obrigatórios (YYYY-MM-DD)' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole.entities;
    const query = { data: { $gte: inicio, $lte: fim } };
    const [saude, apoio] = await Promise.all([
      listarTodos(db.EscalaSaude, query),
      listarTodos(db.EscalaMotoristaGuarda, query),
    ]);

    const funcIds = [...new Set([...saude, ...apoio].map((e) => e.funcionario_id).filter(Boolean))];
    const uniIds = [...new Set([...saude, ...apoio].map((e) => e.unidade_id).filter(Boolean))];
    const [funcs, unis] = await Promise.all([
      funcIds.length ? listarTodos(db.Funcionario, { id: { $in: funcIds } }) : [],
      uniIds.length ? listarTodos(db.UnidadeSaude, { id: { $in: uniIds } }) : [],
    ]);
    const fMap = Object.fromEntries(funcs.map((f) => [f.id, f]));
    const uMap = Object.fromEntries(unis.map((u) => [u.id, u]));

    const montar = (e, grupo) => {
      const f = fMap[e.funcionario_id] || {};
      return {
        id: e.id,
        grupo,
        data: e.data,
        turno: e.turno,
        hora_entrada: e.hora_entrada,
        hora_saida: e.hora_saida,
        intervalo_inicio: e.intervalo_inicio || null,
        intervalo_fim: e.intervalo_fim || null,
        categoria: e.categoria || e.tipo || null,
        observacoes: e.observacoes || null,
        atualizado_em: e.updated_date,
        profissional: {
          id: e.funcionario_id,
          nome: f.nome_completo || null,
          cargo: f.cargo || null,
          setor: f.setor || null,
          registro_profissional: f.registro_profissional || null,
        },
        unidade: e.unidade_id ? { id: e.unidade_id, nome: uMap[e.unidade_id]?.nome || null } : null,
      };
    };

    const escalas = [...saude.map((e) => montar(e, 'saude')), ...apoio.map((e) => montar(e, 'apoio'))]
      .sort((a, b) => a.data.localeCompare(b.data));

    return Response.json({ periodo: { data_inicio: inicio, data_fim: fim }, total: escalas.length, escalas });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}