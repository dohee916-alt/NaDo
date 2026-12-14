export default async () =>
  new Response(JSON.stringify({ ok: true, service: "girls-night" }), {
    headers: {
      "content-type": "application/json"
    }
  });
