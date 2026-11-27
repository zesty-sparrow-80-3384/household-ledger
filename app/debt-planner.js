// Household Ledger — the debt payoff planner: the simulation and the
// controls. Pure functions first (simulatePayoff, snowballOrder,
// avalancheOrder), then the DOM binding. The simulation is a plain
// month-by-month amortisation: each month every debt accrues interest at
// APR/12, minimum payments go to every debt, and every spare dollar goes
// to the one targeted debt. When a debt hits zero, its payment rolls into
// the next target — that roll is the whole snowball.

import { DEBT_EXAMPLE, DEBT_EXTRA_DEFAULT } from './budget-data.js';

// Money formatting, same as the planner's: whole dollars.
export function fmt(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '−' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US')}`;
}

// One debt, cleaned: balance and minimum payment floored at zero, APR
// clamped to 0–99%.
export function cleanDebt(d) {
  return {
    id: String(d.id || ''),
    name: String(d.name || 'Debt').slice(0, 40),
    balance: Math.max(0, Math.floor(Number(d.balance) || 0)),
    apr: Math.min(99, Math.max(0, Number(d.apr) || 0)),
    min: Math.max(0, Math.floor(Number(d.min) || 0)),
  };
}

// Snowball order: smallest balance first. Avalanche order: highest APR
// first. Ties break on the smaller balance, so the order is stable.
export function snowballOrder(debts) {
  return [...debts].sort((a, b) => a.balance - b.balance || b.apr - a.apr);
}
export function avalancheOrder(debts) {
  return [...debts].sort((a, b) => b.apr - a.apr || a.balance - b.balance);
}

// The payoff simulation. debts: cleaned debts with balance > 0.
// extra: spare dollars a month beyond the minimums. order: the debts in
// payoff order. Returns months to debt-free, total interest paid, total
// paid, and the month each debt is cleared. Caps at 600 months (50 years)
// so a payment that cannot cover the interest ends the run honestly
// instead of looping forever.
export function simulatePayoff(debts, extra, order) {
  const live = order
    .map((d) => ({ ...d, balance: d.balance }))
    .filter((d) => d.balance > 0);
  if (live.length === 0) {
    return { months: 0, interest: 0, totalPaid: 0, cleared: [], stuck: false };
  }
  const extraPay = Math.max(0, Math.floor(Number(extra) || 0));
  const minSum = live.reduce((s, d) => s + d.min, 0);
  const monthlyBudget = minSum + extraPay;
  let months = 0;
  let interest = 0;
  let totalPaid = 0;
  const cleared = [];
  while (live.some((d) => d.balance > 0) && months < 600) {
    months += 1;
    // Interest first, on the opening balance of the month.
    for (const d of live) {
      if (d.balance <= 0) continue;
      const due = (d.balance * d.apr) / 100 / 12;
      d.balance += due;
      interest += due;
    }
    // Minimums on every open debt.
    let spare = monthlyBudget;
    for (const d of live) {
      if (d.balance <= 0 || spare <= 0) continue;
      const pay = Math.min(d.balance, d.min, spare);
      d.balance -= pay;
      spare -= pay;
      totalPaid += pay;
    }
    // Everything spare goes to the first open debt in the order.
    // Skip debts that are already cleared — break would stop the spare
    // from ever reaching the next target once the first debt is gone.
    for (const d of live) {
      if (d.balance <= 0 || spare <= 0) continue;
      const pay = Math.min(d.balance, spare);
      d.balance -= pay;
      spare -= pay;
      totalPaid += pay;
      break;
    }
    // Record what cleared this month, in payoff order.
    for (const d of live) {
      if (d.balance <= 0.005 && !cleared.some((c) => c.id === d.id)) {
        cleared.push({ id: d.id, name: d.name, month: months });
      }
    }
  }
  const stuck = live.some((d) => d.balance > 0);
  return {
    months: stuck ? -1 : months,
    interest: Math.round(interest),
    totalPaid: Math.round(totalPaid),
    cleared,
    stuck,
  };
}

// One line comparing the two methods for the results panel.
export function compareLine(snow, aval) {
  if (snow.stuck || aval.stuck) {
    return 'The minimums do not cover the interest on at least one debt — raise the extra payment or the minimums, or the balance never falls.';
  }
  const saved = snow.interest - aval.interest;
  const monthsSooner = snow.months - aval.months;
  if (saved <= 0) {
    return `Both methods finish in ${aval.months} months. The avalanche costs no more here — take it.`;
  }
  if (monthsSooner === 0) {
    return `The avalanche saves ${fmt(saved)} in interest and both finish in ${aval.months} months. The snowball's first win comes sooner — that is what the research says keeps people going.`;
  }
  return `The avalanche saves ${fmt(saved)} in interest and finishes ${monthsSooner} month${monthsSooner === 1 ? '' : 's'} sooner. The snowball's first win comes sooner — that is what the research says keeps people going.`;
}

// --- DOM binding: the debt page's form and results. ---

// Reads the debt rows from the page into cleaned debts.
export function readDebts(doc) {
  const rows = doc.querySelectorAll('[data-debt-row]');
  const debts = [];
  for (const row of rows) {
    const get = (name) => row.querySelector(`[data-field="${name}"]`);
    debts.push(
      cleanDebt({
        id: row.getAttribute('data-debt-row'),
        name: get('name') ? get('name').value : '',
        balance: get('balance') ? get('balance').value : 0,
        apr: get('apr') ? get('apr').value : 0,
        min: get('min') ? get('min').value : 0,
      }),
    );
  }
  return debts.filter((d) => d.balance > 0);
}

// Renders both methods' results into the debt page. Returns both results.
export function renderDebtResults(doc, debts, extra) {
  const snow = simulatePayoff(debts, extra, snowballOrder(debts));
  const aval = simulatePayoff(debts, extra, avalancheOrder(debts));
  const set = (id, text) => {
    const el = doc.getElementById(id);
    if (el) el.textContent = text;
  };
  const monthsText = (r) => (r.stuck ? 'never — minimums too low' : `${r.months} months`);
  // A stuck plan's interest and total are meaningless — the balance runs
  // away for 3,600 simulated months before the cap stops it. Show dashes.
  const moneyText = (r, value) => (r.stuck ? '—' : fmt(value));
  set('snow-months', monthsText(snow));
  set('snow-interest', moneyText(snow, snow.interest));
  set('snow-total', moneyText(snow, snow.totalPaid));
  set('aval-months', monthsText(aval));
  set('aval-interest', moneyText(aval, aval.interest));
  set('aval-total', moneyText(aval, aval.totalPaid));
  set('debt-compare', compareLine(snow, aval));
  const snowOrder = doc.getElementById('snow-order');
  if (snowOrder) {
    snowOrder.textContent = snowballOrder(debts)
      .map((d) => d.name)
      .join(' → ');
  }
  const avalOrder = doc.getElementById('aval-order');
  if (avalOrder) {
    avalOrder.textContent = avalancheOrder(debts)
      .map((d) => d.name)
      .join(' → ');
  }
  return { snow, aval };
}

// Binds the debt page: extra-payment input, add/remove debt rows, and the
// recalculate-on-input behaviour. Returns a refresh function.
export function bindDebtPlanner(doc, onChange) {
  const extraInput = doc.getElementById('debt-extra');
  const tbody = doc.getElementById('debt-rows');
  function refresh() {
    const extra = extraInput ? Math.max(0, Math.floor(Number(extraInput.value) || 0)) : 0;
    onChange(readDebts(doc), extra);
  }
  if (extraInput) extraInput.addEventListener('input', refresh);
  if (tbody) {
    tbody.addEventListener('input', refresh);
    tbody.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-remove-debt]');
      if (!btn) return;
      const row = btn.closest('[data-debt-row]');
      if (row && tbody.querySelectorAll('[data-debt-row]').length > 1) {
        row.remove();
        refresh();
      }
    });
  }
  const add = doc.getElementById('add-debt');
  if (add) {
    add.addEventListener('click', () => {
      const n = tbody.querySelectorAll('[data-debt-row]').length + 1;
      const row = doc.createElement('tr');
      row.setAttribute('data-debt-row', `debt-${Date.now()}`);
      row.innerHTML = `<td><input data-field="name" value="Debt ${n}" aria-label="Debt name"></td><td><input data-field="balance" type="number" min="0" value="1000" aria-label="Balance dollars"></td><td><input data-field="apr" type="number" min="0" max="99" step="0.01" value="20" aria-label="APR percent"></td><td><input data-field="min" type="number" min="0" value="25" aria-label="Minimum payment dollars"></td><td><button type="button" data-remove-debt aria-label="Remove this debt">Remove</button></td>`;
      tbody.appendChild(row);
      refresh();
    });
  }
  const reset = doc.getElementById('reset-debts');
  if (reset) {
    reset.addEventListener('click', () => {
      if (extraInput) extraInput.value = DEBT_EXTRA_DEFAULT;
      const rows = tbody.querySelectorAll('[data-debt-row]');
      rows.forEach((row, i) => {
        const d = DEBT_EXAMPLE[i];
        if (!d) {
          row.remove();
          return;
        }
        const get = (name) => row.querySelector(`[data-field="${name}"]`);
        if (get('name')) get('name').value = d.name;
        if (get('balance')) get('balance').value = d.balance;
        if (get('apr')) get('apr').value = d.apr;
        if (get('min')) get('min').value = d.min;
      });
      refresh();
    });
  }
  return { refresh, readDebts: () => readDebts(doc) };
}
