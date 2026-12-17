import confetti from 'canvas-confetti';
import { parseCSV, toTeams, teamKey } from './csv.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let allTeams = [];   // every registered team (Contacts tab)
let teams = [];      // teams still on the wheel
let rotation = 0;
let spinning = false;
let lastSync = '';

// Winners leave the wheel. Kept in the browser so a page reload doesn't put them back.
const WINNERS_KEY = 'ats-uravugal-winners';
let winners = new Set(JSON.parse(localStorage.getItem(WINNERS_KEY) || '[]'));
const saveWinners = () => localStorage.setItem(WINNERS_KEY, JSON.stringify([...winners]));

// ---------- Data ----------
const busy = () => spinning || $('winner').open;

function updateStatus() {
  const won = allTeams.filter((t) => winners.has(teamKey(t.team))).length;
  $('status').textContent =
    `${teams.length} team${teams.length === 1 ? '' : 's'} on the wheel` +
    (won ? ` · ${won} won` : '') +
    (lastSync ? ` · updated ${lastSync}` : '');
  $('reset').hidden = winners.size === 0;
}

// Rebuild the wheel from the latest data. Never while spinning or while a winner is on screen.
function applyTeams() {
  if (busy()) return;
  teams = allTeams.filter((t) => !winners.has(teamKey(t.team)));
  drawWheel();
  renderContacts();
  updateStatus();
}

async function loadFromSheet({ quiet = false } = {}) {
  if (!quiet) $('status').textContent = 'Loading…';
  try {
    const r = await fetch('/api/sheet', { cache: 'no-store' });
    if (!r.ok) throw new Error(await r.text());
    allTeams = toTeams(parseCSV(await r.text()));
    lastSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    applyTeams();
  } catch (e) {
    if (!quiet || !allTeams.length) $('status').textContent = `Sheet not connected (${e.message})`;
  }
}

const FORM_URL = import.meta.env.VITE_FORM_URL;
if (FORM_URL) { $('register').href = FORM_URL; $('register').hidden = false; }
$('refresh').addEventListener('click', () => loadFromSheet());
// New registrations show up during the event without redeploying.
setInterval(() => loadFromSheet({ quiet: true }), 30000);

$('reset').addEventListener('click', () => {
  if (busy() || !confirm('Put all winners back on the wheel?\nவெற்றியாளர்களை மீண்டும் சக்கரத்தில் சேர்க்கவா?')) return;
  winners = new Set();
  saveWinners();
  applyTeams();
});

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
  if (busy()) return;
  // Make sure past winners are off the wheel before picking (redraws only if something changed).
  if (teams.some((t) => winners.has(teamKey(t.team)))) applyTeams();
  if (!teams.length) return;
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
  // Finish on transitionend, with a timer as backup (e.g. if the tab was in the background).
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(backup);
    spinning = false;
    $('spin').disabled = false;
    const t = teams[i];
    winners.add(teamKey(t.team));
    saveWinners();
    showWinner(t);
  };
  const backup = setTimeout(finish, 5400);
  cv.addEventListener('transitionend', finish, { once: true });
});

// ---------- Winner ----------
function teamDetails(t) {
  return `
    <dl>
      <dt>Team leader</dt><dd>${esc(t.leader || '—')}</dd>
      <dt>Phone</dt><dd>${t.phone ? `<a href="tel:${esc(t.phone.replace(/\s/g, ''))}">${esc(t.phone)}</a>` : '—'}</dd>
      <dt>Members</dt><dd>${t.members.length}</dd>
    </dl>
    <ol class="members">${t.members.map((m) => `<li>${esc(m)}</li>`).join('')}</ol>`;
}

// Photo: the "Photo display link" first, then the proof photo file, then a placeholder.
// (Google blocks uc?export=view inside web pages now, so the thumbnail and image-server links go first.)
function showPhoto(t) {
  const img = $('w-img');
  const id = t.proofId;
  const sources = [
    t.photo,
    id && `https://drive.google.com/thumbnail?id=${id}&sz=w1000`,
    id && `https://lh3.googleusercontent.com/d/${id}=w1000`,
    id && `https://drive.google.com/uc?export=view&id=${id}`,
  ].filter(Boolean);
  const next = () => {
    const src = sources.shift();
    if (src) { img.src = src; return; }
    img.hidden = true;
    $('w-placeholder').hidden = false;
  };
  img.hidden = false;
  $('w-placeholder').hidden = true;
  img.alt = `${t.team} team photo`;
  img.onerror = next;
  img.removeAttribute('src');
  next();
}

// Confetti in the site's gold and plum, drawn on a canvas inside the winner screen.
const shoot = confetti.create($('confetti'), { resize: true });
const CONFETTI_COLORS = ['#f6c453', '#fbe3a1', '#d99a1e', '#fdf3dc', '#74195f', '#b03a8f'];
let confettiTimer;
function celebrate() {
  clearInterval(confettiTimer);
  const base = { colors: CONFETTI_COLORS, ticks: 260, gravity: 0.9, scalar: 1.05 };
  shoot({ ...base, particleCount: 160, spread: 100, startVelocity: 48, origin: { x: 0.5, y: 0.35 } });
  const end = Date.now() + 2600;
  confettiTimer = setInterval(() => {
    if (Date.now() > end) return clearInterval(confettiTimer);
    shoot({ ...base, particleCount: 9, angle: 60, spread: 60, startVelocity: 58, origin: { x: 0, y: 0.75 } });
    shoot({ ...base, particleCount: 9, angle: 120, spread: 60, startVelocity: 58, origin: { x: 1, y: 0.75 } });
  }, 140);
}

function showWinner(t) {
  $('w-team').textContent = t.team;
  showPhoto(t);
  $('w-details').innerHTML = teamDetails(t);
  $('w-details').hidden = true;
  $('w-show').hidden = false;
  $('winner').showModal();
  $('w-card').scrollTop = 0;
  setTimeout(celebrate, 250);
}
$('w-show').addEventListener('click', () => {
  $('w-details').hidden = false;
  $('w-show').hidden = true;
  $('w-details').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
// Back to the wheel: the winner leaves it, and any new registrations are added.
function backToWheel() {
  clearInterval(confettiTimer);
  shoot.reset();
  setTimeout(applyTeams, 0);   // after the dialog has finished closing
}
$('winner').addEventListener('close', backToWheel);
$('winner').querySelector('form').addEventListener('submit', backToWheel);

// ---------- Contacts ----------
function renderContacts() {
  const q = $('search').value.trim().toLowerCase();
  const list = allTeams.filter((t) => !q || [t.team, t.leader, t.phone].join(' ').toLowerCase().includes(q));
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
