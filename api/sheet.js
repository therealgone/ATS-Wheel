// Vercel serverless function: GET /api/sheet
// Fetches the published Google Sheet CSV (SHEET_CSV_URL env var) and returns it.
export default async function handler(req, res) {
  const url = process.env.SHEET_CSV_URL;
  res.setHeader('Cache-Control', 'no-store');

  if (!url) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('SHEET_CSV_URL is not set');
    return;
  }

  try {
    const r = await fetch(url, { redirect: 'follow' });
    if (!r.ok) throw new Error(`Google Sheets responded ${r.status}`);
    const csv = await r.text();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.end(csv);
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end(`Could not load sheet: ${err.message}`);
  }
}
