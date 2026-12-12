// netlify/functions/abuse.js
// Server-side AbuseIPDB lookup. Keeps the API key hidden from the browser.

export const handler = async (event) => {
  const ip = event.queryStringParameters?.ip;
  if (!ip) return json(400, { error: 'Missing ip query parameter' });
  if (!/^[a-fA-F0-9.:]+$/.test(ip)) return json(400, { error: 'Invalid IP format' });

  const key = process.env.ABUSEIPDB_KEY;
  if (!key) return json(500, { error: 'ABUSEIPDB_KEY environment variable is not set.' });

  try {
    const url = `https://api.abuseipdb.com/api/v2/check?ipAddress=${encodeURIComponent(ip)}&maxAgeInDays=90&verbose`;
    const res = await fetch(url, {
      headers: { 'Key': key, 'Accept': 'application/json' }
    });
    if (!res.ok) return json(res.status, { error: `AbuseIPDB returned ${res.status}` });
    const body = await res.json();
    return json(200, body.data);
  } catch (e) {
    return json(502, { error: 'AbuseIPDB unreachable.' });
  }
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
    body: JSON.stringify(body)
  };
}
