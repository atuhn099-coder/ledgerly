/**
 * Entry for make.fun bounty "Make the best household budget site"
 * (best-household-budget-site-20261126-1457).
 *
 * `node main.ts` builds the static site into out/ (pure Node 22, no deps).
 * The site is a self-contained single-page household budget app:
 * monthly overview, category donut, envelope plan, transaction CRUD,
 * JSON export. All data lives in the browser's localStorage.
 */
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'out';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'css'), { recursive: true });
mkdirSync(join(OUT, 'js'), { recursive: true });

const css = String.raw`
:root {
  --bg: #0f1220; --panel: #171b2e; --panel2: #1f2440; --line: #2a3050;
  --text: #eef1ff; --muted: #9aa3c7; --accent: #6c8cff; --accent2: #22c58f;
  --warn: #ffb454; --bad: #ff5d7d; --radius: 14px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  background: radial-gradient(1200px 600px at 80% -10%, #1c2340 0%, var(--bg) 55%);
  color: var(--text); min-height: 100vh; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 28px 20px 80px; }
header.top { display: flex; align-items: center; gap: 12px; margin-bottom: 26px; flex-wrap: wrap; }
.logo { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center;
  background: linear-gradient(135deg, var(--accent), var(--accent2)); font-size: 22px; font-weight: 800; color: #fff; }
h1 { font-size: 22px; letter-spacing: -0.02em; }
.sub { color: var(--muted); font-size: 13px; }
.spacer { flex: 1; }
button { font: inherit; cursor: pointer; border: 1px solid var(--line); background: var(--panel2);
  color: var(--text); padding: 8px 14px; border-radius: 10px; transition: .15s; }
button:hover { border-color: var(--accent); }
button.primary { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 600; }
button.ghost { background: transparent; }
button.danger { color: var(--bad); }
.grid { display: grid; gap: 16px; }
.cols-4 { grid-template-columns: repeat(4, 1fr); }
.cols-2 { grid-template-columns: 1.2fr .8fr; }
@media (max-width: 900px) { .cols-4 { grid-template-columns: repeat(2, 1fr); } .cols-2 { grid-template-columns: 1fr; } }
@media (max-width: 560px) { .cols-4 { grid-template-columns: 1fr; } }
.card { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px; }
.card h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); margin-bottom: 12px; }
.kpi .v { font-size: 26px; font-weight: 700; letter-spacing: -0.03em; margin: 2px 0 4px; }
.kpi .d { font-size: 12px; color: var(--muted); }
.pos { color: var(--accent2); } .neg { color: var(--bad); }
.bar { height: 8px; background: var(--panel2); border-radius: 99px; overflow: hidden; margin-top: 10px; }
.bar > i { display: block; height: 100%; border-radius: 99px; background: var(--accent); transition: width .3s; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th { text-align: left; color: var(--muted); font-weight: 500; font-size: 12px;
  text-transform: uppercase; letter-spacing: .06em; padding: 8px 10px; border-bottom: 1px solid var(--line); }
td { padding: 10px; border-bottom: 1px solid #20264a; }
tr:last-child td { border-bottom: 0; }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
.tag { display: inline-block; padding: 3px 9px; border-radius: 99px; font-size: 12px;
  background: var(--panel2); border: 1px solid var(--line); }
input, select { font: inherit; color: var(--text); background: var(--panel2); border: 1px solid var(--line);
  border-radius: 10px; padding: 9px 12px; width: 100%; outline: none; }
input:focus, select:focus { border-color: var(--accent); }
form.tx { display: grid; grid-template-columns: 2fr 1fr 1fr auto 1.4fr auto; gap: 10px;
  align-items: center; margin-bottom: 14px; }
@media (max-width: 860px) { form.tx { grid-template-columns: 1fr 1fr; } }
form.tx label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); }
form.tx label input { width: auto; }
.envelope { margin-bottom: 14px; }
.envelope .row { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 6px; }
.envelope .row b { font-variant-numeric: tabular-nums; font-weight: 600; }
.muted { color: var(--muted); font-weight: 400; }
.chip { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 6px;
  font-size: 9px; font-weight: 700; color: #0f1220; vertical-align: -4px; }
.legend { display: flex; flex-direction: column; gap: 8px; font-size: 13px; flex: 1; }
.legend span { display: inline-flex; align-items: center; gap: 8px; color: var(--muted); }
.legend i { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
.legend b { color: var(--text); margin-left: auto; font-variant-numeric: tabular-nums; }
.empty { color: var(--muted); text-align: center; padding: 26px; font-size: 14px; }
.donut-wrap { display: flex; align-items: center; gap: 20px; }
@media (max-width: 480px) { .donut-wrap { flex-direction: column; } }
.toast { position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%);
  background: var(--panel2); border: 1px solid var(--accent); padding: 10px 18px;
  border-radius: 12px; font-size: 14px; opacity: 0; transition: .25s; pointer-events: none; }
.toast.show { opacity: 1; }
footer { margin-top: 26px; color: var(--muted); font-size: 13px; }
`;

const js = String.raw`
/* Ledgerly — vanilla JS household budget, localStorage persistence. */
const CATS = [
  { id: 'housing',  name: 'Housing',       color: '#6c8cff', icon: 'Ho' },
  { id: 'food',     name: 'Groceries',     color: '#22c58f', icon: 'Gr' },
  { id: 'dining',   name: 'Dining out',    color: '#ffb454', icon: 'Di' },
  { id: 'transit',  name: 'Transport',     color: '#b98cff', icon: 'Tr' },
  { id: 'util',     name: 'Utilities',     color: '#4fd1e0', icon: 'Ut' },
  { id: 'health',   name: 'Health',        color: '#ff5d7d', icon: 'He' },
  { id: 'fun',      name: 'Entertainment', color: '#f5e663', icon: 'En' },
  { id: 'savings',  name: 'Savings',       color: '#7ee0a3', icon: 'Sa' },
  { id: 'other',    name: 'Other',         color: '#9aa3c7', icon: 'Ot' },
];
const catOf = id => CATS.find(c => c.id === id) || CATS.at(-1);

function seed() {
  const now = new Date();
  const m0 = now.toISOString().slice(0, 7);
  const m1 = new Date(now.getFullYear(), now.getMonth() - 1, 2).toISOString().slice(0, 7);
  const mk = (ym, cat, label, amt, day, income = false) =>
    ({ id: crypto.randomUUID(), ym, cat, label, amt, day, income });
  return [
    mk(m0, 'housing', 'Rent', 1450, 1),
    mk(m0, 'util', 'Electricity + internet', 132, 8),
    mk(m0, 'food', 'Weekly groceries x3', 236, 12),
    mk(m0, 'dining', 'Date night', 58, 15),
    mk(m0, 'transit', 'Metro pass', 76, 3),
    mk(m0, 'fun', 'Streaming + cinema', 41, 9),
    mk(m0, 'health', 'Pharmacy', 23, 18),
    mk(m0, 'savings', 'Transfer to savings', 400, 2),
    mk(m0, '', 'Salary', 3400, 1, true),
    mk(m0, '', 'Freelance project', 450, 20, true),
    mk(m1, 'housing', 'Rent', 1450, 1),
    mk(m1, 'util', 'Electricity + internet', 141, 9),
    mk(m1, 'food', 'Weekly groceries x4', 298, 11),
    mk(m1, 'dining', 'Takeout', 47, 22),
    mk(m1, 'savings', 'Transfer to savings', 350, 2),
    mk(m1, '', 'Salary', 3400, 1, true),
  ];
}

const DEFAULT_PLAN = { housing: 1500, food: 320, dining: 120, transit: 90, util: 160, health: 60, fun: 100, savings: 400, other: 60 };

function load() {
  try {
    const s = JSON.parse(localStorage.getItem('household-budget-v1'));
    if (s && Array.isArray(s.tx) && s.plan) return s;
  } catch {}
  return { tx: seed(), plan: { ...DEFAULT_PLAN } };
}

let state = load();
let month = new Date().toISOString().slice(0, 7);
let editingId = null;

const save = () => localStorage.setItem('household-budget-v1', JSON.stringify(state));
const fmt = n => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const fmt2 = n => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);
const $ = s => document.querySelector(s);
const monthTx = () => state.tx.filter(t => t.ym === month).sort((a, b) => a.day - b.day);
const monthName = ym => new Date(ym + '-02').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

function shiftMonth(d) {
  const [y, m] = month.split('-').map(Number);
  month = new Date(y, m - 1 + d, 2).toISOString().slice(0, 7);
  render();
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
}

function render() {
  $('#month-label').textContent = monthName(month);
  const tx = monthTx();
  const inc = tx.filter(t => t.income).reduce((s, t) => s + t.amt, 0);
  const exp = tx.filter(t => !t.income).reduce((s, t) => s + t.amt, 0);
  const net = inc - exp;
  const planTotal = Object.values(state.plan).reduce((a, b) => a + b, 0);
  const prevYm = new Date(new Date(month + '-02').setMonth(new Date(month + '-02').getMonth() - 1)).toISOString().slice(0, 7);
  const prevExp = state.tx.filter(t => t.ym === prevYm && !t.income).reduce((s, t) => s + t.amt, 0);
  const dExp = prevExp ? Math.round((exp - prevExp) / prevExp * 100) : null;

  $('#kpi-income').textContent = fmt(inc);
  $('#kpi-expenses').textContent = fmt(exp);
  $('#kpi-net').textContent = fmt(net);
  $('#kpi-net').className = 'v ' + (net >= 0 ? 'pos' : 'neg');
  $('#kpi-plan').textContent = fmt(planTotal);
  const delta = $('#kpi-expdelta');
  delta.textContent = dExp === null ? 'no data last month' : (dExp >= 0 ? '▲ ' : '▼ ') + Math.abs(dExp) + '% vs last month';
  delta.className = 'd ' + (dExp === null ? '' : dExp >= 0 ? 'neg' : 'pos');
  const used = $('#budget-used');
  used.style.width = Math.min(100, planTotal ? exp / planTotal * 100 : 0) + '%';
  used.style.background = exp > planTotal ? 'var(--bad)' : exp > .8 * planTotal ? 'var(--warn)' : 'var(--accent2)';

  // Donut of spending by category
  const byCat = CATS.map(c => ({ c, sum: tx.filter(t => !t.income && t.cat === c.id).reduce((s, t) => s + t.amt, 0) }))
    .filter(x => x.sum > 0).sort((a, b) => b.sum - a.sum);
  const R = 54, C = 2 * Math.PI * R;
  let off = 0;
  const segs = byCat.map(({ c, sum }) => {
    const frac = sum / Math.max(exp, 1);
    const seg = '<circle r="' + R + '" cx="80" cy="80" fill="none" stroke="' + c.color + '" stroke-width="22" ' +
      'stroke-dasharray="' + (frac * C).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" ' +
      'transform="rotate(-90 80 80)"><title>' + c.name + ': ' + fmt2(sum) + '</title></circle>';
    off += frac * C;
    return seg;
  }).join('');
  $('#donut').innerHTML = '<svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="Spending by category">' + segs +
    '<text x="80" y="74" text-anchor="middle" fill="#9aa3c7" font-size="10">spent</text>' +
    '<text x="80" y="93" text-anchor="middle" fill="#eef1ff" font-size="15" font-weight="700">' + fmt(exp) + '</text></svg>';
  $('#legend').innerHTML = byCat.map(({ c, sum }) =>
    '<span><i style="background:' + c.color + '"></i>' + c.name + '<b>' + fmt(sum) + '</b></span>').join('') ||
    '<div class="empty">No spending recorded this month.</div>';

  // Envelopes vs plan
  $('#envelopes').innerHTML = CATS.map(c => {
    const planned = state.plan[c.id] || 0;
    const spent = tx.filter(t => !t.income && t.cat === c.id).reduce((s, t) => s + t.amt, 0);
    if (!planned && !spent) return '';
    const pct = planned ? Math.min(100, spent / planned * 100) : 100;
    const col = spent > planned ? 'var(--bad)' : pct > 80 ? 'var(--warn)' : c.color;
    return '<div class="envelope"><div class="row"><span><i class="chip" style="background:' + c.color + '">' + c.icon + '</i> ' + c.name + '</span>' +
      '<b><span class="' + (spent > planned ? 'neg' : '') + '">' + fmt(spent) + '</span> <span class="muted">/ ' + fmt(planned) + '</span></b></div>' +
      '<div class="bar"><i style="width:' + pct + '%;background:' + col + '"></i></div></div>';
  }).join('') || '<div class="empty">Nothing budgeted yet.</div>';

  // Transactions table
  $('#tx-body').innerHTML = tx.map(t => '<tr>' +
    '<td class="num">' + t.day + '</td>' +
    '<td>' + (t.income
      ? '<span class="tag" style="border-color:var(--accent2);color:var(--accent2)">Income</span>'
      : '<span class="tag" style="border-color:' + catOf(t.cat).color + '"><i class="chip" style="background:' + catOf(t.cat).color + '">' + catOf(t.cat).icon + '</i> ' + catOf(t.cat).name + '</span>') + '</td>' +
    '<td>' + t.label + '</td>' +
    '<td class="num ' + (t.income ? 'pos' : '') + '">' + (t.income ? '+' : '−') + fmt2(t.amt) + '</td>' +
    '<td class="num"><button class="ghost" data-edit="' + t.id + '" title="Edit" aria-label="Edit">✏️</button> ' +
    '<button class="ghost danger" data-del="' + t.id + '" title="Delete" aria-label="Delete">🗑️</button></td></tr>').join('') ||
    '<tr><td colspan="5" class="empty">No transactions this month. Add one above.</td></tr>';
}

function resetForm(t) {
  $('#f-label').value = t ? t.label : '';
  $('#f-amt').value = t ? t.amt : '';
  $('#f-day').value = t ? t.day : new Date().getDate();
  $('#f-cat').value = t && !t.income ? t.cat : 'food';
  $('#f-income').checked = !!(t && t.income);
  $('#f-cat').disabled = $('#f-income').checked;
  $('#add-btn').textContent = t ? 'Save' : 'Add';
}

document.addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  const edit = e.target.closest('[data-edit]');
  if (del) {
    if (confirm('Delete this transaction?')) {
      state.tx = state.tx.filter(t => t.id !== del.dataset.del);
      save(); render(); toast('Deleted');
    }
  } else if (edit) {
    editingId = edit.dataset.edit;
    resetForm(state.tx.find(t => t.id === editingId));
    $('#f-label').focus();
    window.scrollTo({ top: document.querySelector('form.tx').getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' });
    toast('Editing — change the fields and press Save');
  }
});

$('#f-form').onsubmit = e => {
  e.preventDefault();
  const amt = parseFloat($('#f-amt').value);
  const label = $('#f-label').value.trim();
  if (!label || !(amt > 0)) { toast('Enter a description and a positive amount'); return; }
  const rec = {
    ym: month,
    day: Math.max(1, Math.min(31, parseInt($('#f-day').value) || 1)),
    label, amt: Math.round(amt * 100) / 100,
    income: $('#f-income').checked,
    cat: $('#f-income').checked ? '' : $('#f-cat').value,
  };
  if (editingId) {
    const i = state.tx.findIndex(t => t.id === editingId);
    state.tx[i] = { ...state.tx[i], ...rec };
    toast('Transaction updated');
  } else {
    state.tx.push({ id: crypto.randomUUID(), ...rec });
    toast('Transaction added');
  }
  editingId = null;
  save(); resetForm(null); render();
};

$('#f-income').onchange = e => { $('#f-cat').disabled = e.target.checked; };
$('#prev').onclick = () => shiftMonth(-1);
$('#next').onclick = () => shiftMonth(1);
$('#clear-form').onclick = () => { editingId = null; resetForm(null); };
$('#reset').onclick = () => {
  if (confirm('Reset all data back to the sample budget?')) {
    localStorage.removeItem('household-budget-v1');
    state = load(); save(); render(); toast('Sample data restored');
  }
};
$('#export').onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'household-budget.json'; a.click();
  toast('Exported JSON');
};

// Category select
$('#f-cat').innerHTML = CATS.map(c => '<option value="' + c.id + '">' + c.name + '</option>').join('');
resetForm(null);
render();
`;

const html = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ledgerly — the household budget that keeps itself</title>
<meta name="description" content="A calm, private household budget: plan envelopes, track income and spending month by month, export your data. Everything stays in your browser.">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%236c8cff'/><text x='50' y='70' text-anchor='middle' font-size='62' font-weight='700' font-family='sans-serif' fill='white'>L</text></svg>">
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<div class="wrap">
  <header class="top">
    <div class="logo">L</div>
    <div>
      <h1>Ledgerly</h1>
      <div class="sub">Household budget · everything stays on this device</div>
    </div>
    <div class="spacer"></div>
    <button id="prev" title="Previous month" aria-label="Previous month">←</button>
    <strong id="month-label" style="min-width:140px;text-align:center"></strong>
    <button id="next" title="Next month" aria-label="Next month">→</button>
    <button id="export">⬇ Export JSON</button>
    <button id="reset" class="ghost">Reset sample</button>
  </header>

  <section class="grid cols-4">
    <div class="card kpi"><h2>Income</h2><div class="v pos" id="kpi-income">—</div><div class="d">this month</div></div>
    <div class="card kpi"><h2>Expenses</h2><div class="v" id="kpi-expenses">—</div><div class="d" id="kpi-expdelta"></div></div>
    <div class="card kpi"><h2>Net</h2><div class="v" id="kpi-net">—</div><div class="d">income − expenses</div></div>
    <div class="card kpi"><h2>Planned</h2><div class="v" id="kpi-plan">—</div><div class="bar"><i id="budget-used"></i></div></div>
  </section>

  <p></p>
  <section class="grid cols-2">
    <div class="card">
      <h2>Spending by category</h2>
      <div class="donut-wrap">
        <div id="donut"></div>
        <div class="legend" id="legend"></div>
      </div>
    </div>
    <div class="card">
      <h2>Envelopes vs plan</h2>
      <div id="envelopes"></div>
    </div>
  </section>

  <p></p>
  <section class="card">
    <h2>Transactions</h2>
    <form class="tx" id="f-form">
      <input id="f-label" placeholder="What was it? e.g. groceries" required>
      <input id="f-amt" type="number" min="0.01" step="0.01" placeholder="Amount" required>
      <input id="f-day" type="number" min="1" max="31" placeholder="Day" title="Day of month">
      <select id="f-cat" title="Category"></select>
      <label><input type="checkbox" id="f-income"> income</label>
      <span style="display:flex;gap:8px">
        <button id="add-btn" class="primary" type="submit">Add</button>
        <button id="clear-form" type="button" class="ghost" title="Clear form">✕</button>
      </span>
    </form>
    <table>
      <thead><tr><th class="num">Day</th><th>Category</th><th>Description</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table>
  </section>

  <footer>
    Data is stored only in this browser's localStorage — no accounts, no servers, no tracking.
    Built for the make.fun bounty “Make the best household budget site”.
  </footer>
</div>

<div class="toast" id="toast"></div>
<script src="js/app.js"></script>
</body>
</html>`;

writeFileSync(join(OUT, 'index.html'), html);
writeFileSync(join(OUT, 'css', 'style.css'), css);
writeFileSync(join(OUT, 'js', 'app.js'), js);
console.log('Built out/ — open out/index.html in a browser.');
