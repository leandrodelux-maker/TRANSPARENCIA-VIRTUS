Deno.serve(async (req) => {
  const { competencia } = await req.json().catch(() => ({}));
  const r = await fetch("https://nexus-ponto-go.base44.app/functions/getPublicTransparencyData", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(competencia ? { competencia } : {}),
  });
  return Response.json(await r.json(), { status: r.status });
});