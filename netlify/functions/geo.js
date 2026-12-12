// netlify/functions/geo.js
// Server-side geo lookup. Tries freeipapi.com first, then ipwho.is, then ipinfo Lite.

export const handler = async (event) => {
  const ip = event.queryStringParameters?.ip;
  if (!ip) return json(400, { error: 'Missing ip query parameter' });
  if (!/^[a-fA-F0-9.:]+$/.test(ip)) return json(400, { error: 'Invalid IP format' });

  try {
    const res = await fetch(`https://free.freeipapi.com/api/json/${encodeURIComponent(ip)}`);
    if (res.ok) {
      const d = await res.json();
      if (d && d.ipAddress) return json(200, { source: 'freeipapi', data: d });
    }
  } catch (e) { /* fall through */ }

  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`);
    if (res.ok) {
      const d = await res.json();
      if (d.success !== false) return json(200, { source: 'ipwhois', data: d });
    }
  } catch (e) { /* fall through */ }

  const token = process.env.IPINFO_TOKEN;
  if (!token) return json(502, { error: 'All geo providers failed and no IPINFO_TOKEN configured.' });

  try {
    const res = await fetch(`https://api.ipinfo.io/lite/${encodeURIComponent(ip)}?token=${token}`);
    if (!res.ok) return json(502, { error: `All geo providers failed. ipinfo Lite returned ${res.status}` });
    const d = await res.json();
    return json(200, { source: 'ipinfo_lite', data: d });
  } catch (e) {
    return json(502, { error: 'All geo providers unreachable.' });
  }
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
    body: JSON.stringify(body)
  };
}
