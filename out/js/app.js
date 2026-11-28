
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
