// Vercel serverless function: GET /api/sheet
// Fetches the published Google Sheet CSV (SHEET_CSV_URL env var) and returns it.
// Accept any Google Sheet link (/edit, #gid=…, export, gviz) and use the CSV export for sheet links.
function toCsvUrl(raw) {
  const url = raw.trim().replace(/^["']|["']$/g, '');
  const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!m || /\/d\/e\//.test(url) || /\/gviz\/|format=csv/.test(url)) return url;
  const gid = url.match(/[#&?]gid=(\d+)/);
  return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv${gid ? `&gid=${gid[1]}` : ''}`;
}

export default async function handler(req, res) {
  const url = process.env.SHEET_CSV_URL ? toCsvUrl(process.env.SHEET_CSV_URL) : '';
  res.setHeader('Cache-Control', 'no-store');

  if (!url) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('SHEET_CSV_URL is not set');
    return;
  }

  try {
    const r = await fetch(url, { redirect: 'follow' });
    if (r.status === 401 || r.status === 403) {
      throw new Error(`Google Sheets responded ${r.status}: set the sheet to "Anyone with the link: Viewer"`);
    }
    if (!r.ok) throw new Error(`Google Sheets responded ${r.status}`);
    const csv = await r.text();
    if (/^\s*<!doctype html|^\s*<html/i.test(csv)) {
      throw new Error('The sheet link returned a Google page, not CSV. Set the sheet to "Anyone with the link: Viewer".');
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.end(csv);
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end(`Could not load sheet: ${err.message}`);
  }
}
