// Small CSV parser (handles quotes, commas and line breaks inside quoted cells).
export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

// Google Drive file id from any Drive link (open?id=…, /file/d/…/view, thumbnail?id=…).
export function driveId(url) {
  const m = String(url || '').match(/[?&]id=([\w-]{10,})|\/d\/([\w-]{10,})/);
  return m ? m[1] || m[2] : '';
}

// Same team name regardless of capitals or extra spaces.
export const teamKey = (name) => name.trim().replace(/\s+/g, ' ').toLowerCase();

/**
 * Turn the registration sheet into team objects. Columns are found by header name:
 * Timestamp, Team name, Proof photo, Phone number, Team leader name, Photo display link,
 * Member 1 … Member 15 (an older single "Member names" column also works).
 * Rows without a team name are skipped; a repeated team name keeps only its first row.
 */
export function toTeams(rows) {
  if (rows.length < 2) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
  const iTeam = col('team name');
  const iLeader = col('leader');
  const iPhone = col('phone', 'mobile', 'whatsapp');
  const iTime = col('timestamp');
  const iPhoto = col('photo display', 'display link');
  const iProof = col('proof');
  const memberCols = head
    .map((h, i) => ({ i, n: (h.match(/^member\s*(\d+)$/) || [])[1] }))
    .filter((m) => m.n)
    .sort((a, b) => a.n - b.n)
    .map((m) => m.i);
  const iMemberList = memberCols.length ? -1 : col('member');
  const get = (r, i) => (i >= 0 && r[i] ? r[i].trim() : '');

  const seen = new Set();
  const teams = [];
  for (const r of rows.slice(1)) {
    const team = get(r, iTeam);
    if (!team || seen.has(teamKey(team))) continue;
    seen.add(teamKey(team));
    const members = memberCols.length
      ? memberCols.map((i) => get(r, i)).filter(Boolean)
      : get(r, iMemberList).split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
    const photo = get(r, iPhoto);
    teams.push({
      team,
      leader: get(r, iLeader),
      phone: get(r, iPhone),
      members,
      time: get(r, iTime),
      photo: /^https?:\/\//.test(photo) ? photo : '',
      proofId: driveId(get(r, iProof).split(/[,\s]+/)[0]),
    });
  }
  return teams;
}
