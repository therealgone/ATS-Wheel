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

// Turn Google Form response rows into team objects.
export function toTeams(rows) {
  if (rows.length < 2) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
  const iTeam = col('team name');
  const iLeader = col('leader');
  const iPhone = col('phone', 'mobile', 'whatsapp');
  const iMembers = col('member');
  const iTime = col('timestamp');
  const get = (r, i) => (i >= 0 && r[i] ? r[i].trim() : '');

  return rows.slice(1)
    .map((r) => {
      const members = get(r, iMembers).split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
      return {
        team: get(r, iTeam),
        leader: get(r, iLeader),
        phone: get(r, iPhone),
        members,
        time: get(r, iTime),
      };
    })
    .filter((t) => t.team);
}
