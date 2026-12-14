import { parseCSV, toTeams } from './csv.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let teams = [];
let rotation = 0;
let spinning = false;

// ---------- Data ----------
function setTeams(list, source) {
  teams = list;
  $('status').textContent = `${teams.length} team${teams.length === 1 ? '' : 's'} · ${source}`;
  drawWheel();
  renderContacts();
}

async function loadFromSheet() {
  $('status').textContent = 'Loading…';
  try {
    const r = await fetch('/api/sheet', { cache: 'no-store' });
    if (!r.ok) throw new Error(await r.text());
    setTeams(toTeams(parseCSV(await r.text())), 'Google Sheet');
  } catch (e) {
    $('status').textContent = `Sheet not connected (${e.message})`;
  }
}

const FORM_URL = import.meta.env.VITE_FORM_URL;
if (FORM_URL) { $('register').href = FORM_URL; $('register').hidden = false; }
$('refresh').addEventListener('click', loadFromSheet);

// ---------- Tabs ----------
document.querySelectorAll('.tab').forEach((btn) =>
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.view').forEach((v) => (v.hidden = v.id !== btn.dataset.view));
  })
);

// ---------- Wheel ----------
const SEGMENTS = [
  { fill: '#561047', text: '#f6c453' },
  { fill: '#f6c453', text: '#3d0a32' },
  { fill: '#74195f', text: '#fbe3a1' },
  { fill: '#3d0a32', text: '#f6c453' },
];
const hubLogo = new Image();
hubLogo.src = '/img/ats-logo.webp';
hubLogo.onload = () => drawWheel();

function drawWheel() {
  const cv = $('wheel');
  const ctx = cv.getContext('2d');
  const size = cv.width, c = size / 2;
  const rimW = 22, R = c - rimW - 2;           // segment radius
  ctx.clearRect(0, 0, size, size);

  // Segments
  if (!teams.length) {
    ctx.fillStyle = '#3d0a32';
    ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9a9bf'; ctx.font = '600 24px "Noto Sans Tamil", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Waiting for registrations', c, c + 110);
  } else {
    const seg = (Math.PI * 2) / teams.length;
    const fontSize = Math.max(12, Math.min(21, 300 / teams.length + 8));
    teams.forEach((t, i) => {
      let style = SEGMENTS[i % SEGMENTS.length];
      if (i === teams.length - 1 && i > 0 && i % SEGMENTS.length === 0) style = SEGMENTS[2]; // no same colour next to first
      const start = -Math.PI / 2 + i * seg;
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.arc(c, c, R, start, start + seg);
      ctx.closePath();
      ctx.fillStyle = style.fill;
      ctx.fill();
      ctx.strokeStyle = 'rgba(246,196,83,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();

      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(start + seg / 2);
      ctx.fillStyle = style.text;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const max = R - 20 - 82;
      let fs = fontSize;
      ctx.font = `700 ${fs}px "Noto Sans Tamil", sans-serif`;
      const w = ctx.measureText(t.team).width;
      if (w > max) {
        fs = Math.max(fontSize * 0.6, (fontSize * max * 0.97) / w);
        ctx.font = `700 ${fs}px "Noto Sans Tamil", sans-serif`;
      }
      let label = t.team;
      if (ctx.measureText(label).width > max) {
        while (label.length > 2 && ctx.measureText(label + '…').width > max) label = label.slice(0, -1);
        label += '…';
      }
      ctx.fillText(label, R - 20, 0);
      ctx.restore();
    });
  }

  // Gold rim with lights
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#fde7a6'); g.addColorStop(0.45, '#d99a1e'); g.addColorStop(1, '#fbd879');
  ctx.beginPath(); ctx.arc(c, c, R + rimW / 2, 0, Math.PI * 2);
  ctx.strokeStyle = g; ctx.lineWidth = rimW; ctx.stroke();
  ctx.beginPath(); ctx.arc(c, c, R + 1, 0, Math.PI * 2);
  ctx.strokeStyle = '#2a0622'; ctx.lineWidth = 2; ctx.stroke();
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    const x = c + Math.cos(a) * (R + rimW / 2), y = c + Math.sin(a) * (R + rimW / 2);
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = k % 2 ? '#fff7dc' : '#3d0a32'; ctx.fill();
  }

  // Hub with ATS logo
  const hubR = 62;
  ctx.beginPath(); ctx.arc(c, c, hubR + 6, 0, Math.PI * 2);
  ctx.fillStyle = '#2a0622'; ctx.fill();
  ctx.strokeStyle = '#f6c453'; ctx.lineWidth = 4; ctx.stroke();
  if (hubLogo.complete && hubLogo.naturalWidth) {
    ctx.drawImage(hubLogo, c - hubR, c - hubR, hubR * 2, hubR * 2);
  }
}

function randomIndex(n) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
}

$('spin').addEventListener('click', () => {
  if (spinning || !teams.length) return;
  spinning = true;
  $('spin').disabled = true;

  const i = randomIndex(teams.length);
  const segDeg = 360 / teams.length;
  const jitter = (Math.random() - 0.5) * segDeg * 0.7;
  const target = (((-(i + 0.5) * segDeg + jitter) % 360) + 360) % 360;
  const current = ((rotation % 360) + 360) % 360;
  rotation += 360 * 6 + ((target - current + 360) % 360);

  const cv = $('wheel');
  cv.style.transition = 'transform 5s cubic-bezier(0.17, 0.67, 0.12, 1)';
  cv.style.transform = `rotate(${rotation}deg)`;
  cv.addEventListener('transitionend', () => {
    spinning = false;
    $('spin').disabled = false;
    showWinner(teams[i]);
  }, { once: true });
});

// ---------- Winner ----------
function teamDetails(t) {
  return `
    <dl>
      <dt>Team leader</dt><dd>${esc(t.leader || '—')}</dd>
      <dt>Phone</dt><dd>${t.phone ? `<a href="tel:${esc(t.phone.replace(/\s/g, ''))}">${esc(t.phone)}</a>` : '—'}</dd>
      <dt>Members</dt><dd>${t.members.length}</dd>
      ${t.time ? `<dt>Registered</dt><dd>${esc(t.time)}</dd>` : ''}
    </dl>
    <ol class="members">${t.members.map((m) => `<li>${esc(m)}</li>`).join('')}</ol>`;
}

function showWinner(t) {
  $('w-team').textContent = t.team;
  $('w-details').innerHTML = teamDetails(t);
  $('w-details').hidden = true;
  $('w-show').hidden = false;
  $('winner').showModal();
}
$('w-show').addEventListener('click', () => {
  $('w-details').hidden = false;
  $('w-show').hidden = true;
});

// ---------- Contacts ----------
function renderContacts() {
  const q = $('search').value.trim().toLowerCase();
  const list = teams.filter((t) => !q || [t.team, t.leader, t.phone].join(' ').toLowerCase().includes(q));
  $('rows').innerHTML = list.length
    ? list.map((t, n) => `
      <tr>
        <td>${n + 1}</td>
        <td>${esc(t.team)}</td>
        <td>${esc(t.leader)}</td>
        <td>${t.phone ? `<a href="tel:${esc(t.phone.replace(/\s/g, ''))}">${esc(t.phone)}</a>` : ''}</td>
        <td><details><summary>${t.members.length}</summary>${esc(t.members.join(', '))}</details></td>
      </tr>`).join('')
    : `<tr><td colspan="5" class="empty">No teams</td></tr>`;
}
$('search').addEventListener('input', renderContacts);

drawWheel();
document.fonts.ready.then(drawWheel);
loadFromSheet();
