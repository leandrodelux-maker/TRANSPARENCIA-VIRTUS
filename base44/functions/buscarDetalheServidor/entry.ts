Deno.serve(async (req) => {
  const { public_id, competencia } = await req.json();
  const r = await fetch("https://nexus-ponto-go.base44.app/functions/getPublicTransparencyDetail", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": Deno.env.get("NEXUS_PONTO_API_KEY") ?? "" },
    body: JSON.stringify({ public_id, competencia }),
  });
  return Response.json(await r.json(), { status: r.status });
});