// Household Ledger — the budget planner: the arithmetic and the controls.
// Pure functions first (computePlan, groupTotals, savingsRate), then the
// DOM binding that wires them to the planner page. Nothing here touches
// the network; every number comes from budget-data.js or the page's inputs.

import { CATEGORIES, GROUP_LABELS, PRESETS, TARGETS } from './budget-data.js';

// Money formatting: whole dollars, US style, no cents in the plan view.
export function fmt(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '−' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US')}`;
}

// One category amount, clamped to a sane range (0 to $99,999 a month).
export function cleanAmount(value) {
  const n = Math.floor(Number(value) || 0);
  return Math.min(99999, Math.max(0, n));
}

// The plan's arithmetic. Takes take-home pay and a map of category id to
// monthly amount, and returns everything the page shows: per-group totals
// and shares, the total planned, what is left unassigned, and the savings
// rate. A negative remainder means the plan spends more than the pay.
export function computePlan(income, amounts) {
  const pay = cleanAmount(income);
  const groups = { needs: 0, wants: 0, savings: 0 };
  for (const c of CATEGORIES) {
    groups[c.group] += cleanAmount(amounts[c.id]);
  }
  const planned = groups.needs + groups.wants + groups.savings;
  const remaining = pay - planned;
  const savingsRate = pay > 0 ? groups.savings / pay : 0;
  const shares = {
    needs: pay > 0 ? groups.needs / pay : 0,
    wants: pay > 0 ? groups.wants / pay : 0,
    savings: savingsRate,
  };
  return { pay, groups, planned, remaining, savingsRate, shares };
}

// How far a group's share sits from its 50/30/20 target, in percentage
// points. Positive means over target.
export function targetGap(share, group) {
  return Math.round((share - TARGETS[group]) * 100);
}

// The plan's one-line verdict, for the summary strip at the top of the
// planner page.
export function planVerdict(plan) {
  if (plan.pay <= 0) return 'Enter your take-home pay above and the plan comes alive.';
  if (plan.remaining < 0) {
    return `Over budget by ${fmt(-plan.remaining)} a month. Trim a want first — that is what wants are for.`;
  }
  if (plan.remaining === 0) return 'Zero-based: every dollar has a job. That is the whole method, working.';
  if (plan.savingsRate >= 0.2) {
    return `${fmt(plan.remaining)} a month is still unassigned. Give it a job — extra debt payment is the highest-return job there is.`;
  }
  return `${fmt(plan.remaining)} a month is still unassigned, and savings are below 20%. Send the unassigned money to savings first.`;
}

// A preset's amounts for a given income, as a plain id-to-amount map.
export function presetAmounts(presetId, income) {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return null;
  return preset.build(cleanAmount(income));
}

// --- DOM binding: wires the planner page's inputs to the arithmetic. ---

// Renders the three group bars and the totals line into the planner page.
// Called on every input change, so the page is always live.
export function renderPlan(doc, income, amounts) {
  const plan = computePlan(income, amounts);
  const set = (id, text) => {
    const el = doc.getElementById(id);
    if (el) el.textContent = text;
  };
  set('plan-pay', fmt(plan.pay));
  set('plan-planned', fmt(plan.planned));
  set('plan-remaining', fmt(plan.remaining));
  set('plan-savings-rate', `${Math.round(plan.savingsRate * 100)}%`);
  set('plan-verdict', planVerdict(plan));
  const remainingEl = doc.getElementById('plan-remaining');
  if (remainingEl) {
    remainingEl.classList.toggle('over', plan.remaining < 0);
    remainingEl.classList.toggle('good', plan.remaining >= 0 && plan.pay > 0);
  }
  for (const group of ['needs', 'wants', 'savings']) {
    const bar = doc.getElementById(`bar-${group}`);
    if (bar) bar.style.width = `${Math.min(100, Math.round(plan.shares[group] * 100))}%`;
    set(`total-${group}`, fmt(plan.groups[group]));
    const gap = targetGap(plan.shares[group], group);
    set(
      `gap-${group}`,
      plan.pay > 0
        ? `${Math.round(plan.shares[group] * 100)}% of pay — target ${Math.round(TARGETS[group] * 100)}% (${gap >= 0 ? '+' : ''}${gap} pts)`
        : '—',
    );
  }
  // The allocation donut: each group's arc is its share of take-home pay,
  // drawn from the top clockwise. The pale track underneath is the money
  // with no job yet (the unassigned remainder).
  const CIRC = 2 * Math.PI * 48;
  let arcStart = 0;
  for (const group of ['needs', 'wants', 'savings']) {
    const arc = doc.getElementById(`donut-${group}`);
    const len = plan.shares[group] * CIRC;
    if (arc) {
      arc.setAttribute('stroke-dasharray', `${Math.max(0, len).toFixed(2)} ${CIRC.toFixed(2)}`);
      arc.setAttribute('stroke-dashoffset', (-arcStart).toFixed(2));
    }
    set(`donut-${group}-label`, `${Math.round(plan.shares[group] * 100)}% · ${fmt(plan.groups[group])}`);
    arcStart += len;
  }
  return plan;
}

// Binds the planner page: income input, one number input per category,
// the preset buttons, and the reset button. Returns a function that reads
// the current amounts from the page.
export function bindPlanner(doc, onChange) {
  const incomeInput = doc.getElementById('income');
  const amountInputs = {};
  for (const c of CATEGORIES) {
    const el = doc.getElementById(`amount-${c.id}`);
    if (el) amountInputs[c.id] = el;
  }
  function readAmounts() {
    const amounts = {};
    for (const c of CATEGORIES) {
      amounts[c.id] = cleanAmount(amountInputs[c.id] ? amountInputs[c.id].value : 0);
    }
    return amounts;
  }
  function refresh() {
    const income = incomeInput ? cleanAmount(incomeInput.value) : 0;
    onChange(income, readAmounts());
  }
  if (incomeInput) incomeInput.addEventListener('input', refresh);
  for (const el of Object.values(amountInputs)) el.addEventListener('input', refresh);
  const presetButtons = doc.querySelectorAll('[data-preset]');
  for (const btn of presetButtons) {
    btn.addEventListener('click', () => {
      const income = incomeInput ? cleanAmount(incomeInput.value) : 0;
      const amounts = presetAmounts(btn.getAttribute('data-preset'), income);
      if (!amounts) return;
      for (const c of CATEGORIES) {
        if (amountInputs[c.id]) amountInputs[c.id].value = amounts[c.id];
      }
      refresh();
    });
  }
  const reset = doc.getElementById('reset-plan');
  if (reset) {
    reset.addEventListener('click', () => {
      if (incomeInput) incomeInput.value = 6800;
      for (const c of CATEGORIES) {
        if (amountInputs[c.id]) amountInputs[c.id].value = c.amount;
      }
      refresh();
    });
  }
  return { readAmounts, refresh };
}

export { GROUP_LABELS };
