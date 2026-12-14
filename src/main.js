import { parseCSV, toTeams } from './csv.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const COLORS = ['#8b1e3f', '#d4a017', '#1f6f5c', '#c2410c', '#5b3a8c', '#0f5e9c'];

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
function drawWheel() {
  const cv = $('wheel');
  const ctx = cv.getContext('2d');
  const size = cv.width, r = size / 2;
  ctx.clearRect(0, 0, size, size);

  if (!teams.length) {
    ctx.fillStyle = '#eee';
    ctx.beginPath(); ctx.arc(r, r, r - 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#888'; ctx.font = '22px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('No teams yet', r, r);
    return;
  }

  const seg = (Math.PI * 2) / teams.length;
  const fontSize = Math.max(11, Math.min(22, 300 / teams.length + 8));
  teams.forEach((t, i) => {
    const start = -Math.PI / 2 + i * seg;
    ctx.beginPath();
    ctx.moveTo(r, r);
    ctx.arc(r, r, r - 4, start, start + seg);
    ctx.closePath();
    let color = COLORS[i % COLORS.length];
    if (i === teams.length - 1 && i % COLORS.length === 0 && i > 0) color = COLORS[2]; // avoid same colour next to first
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

    ctx.save();
    ctx.translate(r, r);
    ctx.rotate(start + seg / 2);
    ctx.fillStyle = '#fff';
    ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    let label = t.team;
    while (ctx.measureText(label).width > r - 70 && label.length > 3) label = label.slice(0, -2);
    if (label !== t.team) label = label.slice(0, -1) + '…';
    ctx.fillText(label, r - 18, 0);
    ctx.restore();
  });

  ctx.beginPath(); ctx.arc(r, r, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 4; ctx.stroke();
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
loadFromSheet();
