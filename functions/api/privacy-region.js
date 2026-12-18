// Return only the coarse privacy regime, never a visitor's IP or raw location.
export function onRequestGet({ request }) {
  return new Response(JSON.stringify({
    us: request.cf?.country === "US",
    gpc: request.headers.get("Sec-GPC")?.trim() === "1",
  }), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Vary": "Sec-GPC",
    },
  });
}
