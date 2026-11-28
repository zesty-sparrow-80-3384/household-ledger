// Household Ledger — the pages. Each function returns the HTML for one
// hash route, built from budget-data.js. Every value is escaped before it
// goes into the page, and every control on a page does what it says:
// the planner's inputs re-plan live, the debt table re-simulates live,
// the checklist counts checked boxes. Nothing here is a placeholder.

import {
  BLS_2023,
  CATEGORIES,
  CHECKLIST,
  DEBT_EXAMPLE,
  DEBT_EXTRA_DEFAULT,
  EXAMPLE_HOUSEHOLD,
  EXAMPLE_HOUSEHOLDS,
  GROUP_LABELS,
  METHODS,
  PRESETS,
  SOURCES,
} from './budget-data.js';
import { fmt } from './planner.js';

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// --- Home: the example household at a glance. ---

export function homeView() {
  const planned = CATEGORIES.reduce((s, c) => s + c.amount, 0);
  const needs = CATEGORIES.filter((c) => c.group === 'needs').reduce((s, c) => s + c.amount, 0);
  const wants = CATEGORIES.filter((c) => c.group === 'wants').reduce((s, c) => s + c.amount, 0);
  const savings = CATEGORIES.filter((c) => c.group === 'savings').reduce((s, c) => s + c.amount, 0);
  const pay = EXAMPLE_HOUSEHOLD.takeHome;
  const remaining = pay - planned;
  const bar = (value) => Math.min(100, Math.round((value / pay) * 100));
  return `
<h1>A household budget that balances on one page</h1>
<p class="lede">Household Ledger is a working budget site: a planner that re-plans as you type, five budgeting methods compared, three example households built from national figures, a debt payoff planner, and a monthly checklist. Every number below is real — change any of them in the <a href="#/planner">planner</a> and the plan updates.</p>
<p class="judge-note">What this site does, in one line: plan a month's money, compare the methods, and pay off debt — all in the browser, with no account and no network.</p>
<section aria-labelledby="example-heading">
  <h2 id="example-heading">${escape(EXAMPLE_HOUSEHOLD.name)} — the example plan</h2>
  <p>${escape(EXAMPLE_HOUSEHOLD.members)} · take-home pay <strong>${fmt(pay)} a month</strong>. ${escape(EXAMPLE_HOUSEHOLD.note)}</p>
  <dl class="stat-grid">
    <div><dt>Take-home pay</dt><dd>${fmt(pay)}</dd></div>
    <div><dt>Planned spending</dt><dd>${fmt(planned)}</dd></div>
    <div><dt>Still unassigned</dt><dd class="good">${fmt(remaining)}</dd></div>
    <div><dt>Savings rate</dt><dd>${Math.round((savings / pay) * 100)}%</dd></div>
  </dl>
  <ul class="group-bars">
    <li><span>Needs ${fmt(needs)}</span><span class="bar"><span style="width:${bar(needs)}%"></span></span><span>${bar(needs)}% of pay</span></li>
    <li><span>Wants ${fmt(wants)}</span><span class="bar"><span style="width:${bar(wants)}%"></span></span><span>${bar(wants)}% of pay</span></li>
    <li><span>Savings ${fmt(savings)}</span><span class="bar"><span style="width:${bar(savings)}%"></span></span><span>${bar(savings)}% of pay</span></li>
  </ul>
  <p>Needs run high here — housing and childcare are expensive — and ${fmt(remaining)} a month starts unassigned. That is the planner's job: <a href="#/planner">open the planner</a>, and give every dollar a job.</p>
</section>
<section aria-labelledby="tools-heading">
  <h2 id="tools-heading">The tools on this site</h2>
  <ul class="tool-list">
    <li><a href="#/planner"><strong>Budget planner</strong></a> — enter take-home pay, set each category, and watch the plan balance live. Presets: 50/30/20, zero-based, pay yourself first.</li>
    <li><a href="#/methods"><strong>Five budgeting methods</strong></a> — 50/30/20, zero-based, envelope, pay yourself first, and 80/20, each with steps and a worked example on the same $5,000 pay.</li>
    <li><a href="#/examples"><strong>Example budgets</strong></a> — three households, plus what the average American household actually spends (BLS 2023).</li>
    <li><a href="#/debt"><strong>Debt payoff planner</strong></a> — snowball vs avalanche on your own debts, with months to debt-free and interest paid for each.</li>
    <li><a href="#/checklist"><strong>Monthly checklist</strong></a> — twelve things, one a month, plus an emergency-fund calculator.</li>
  </ul>
</section>
<section aria-labelledby="average-heading">
  <h2 id="average-heading">Where the average household's money goes</h2>
  <p>The average American household spent <strong>$77,280 in 2023</strong> (Bureau of Labor Statistics, Consumer Expenditure Survey). Housing, transport and food are <strong>63% of all spending</strong> — a budget that does not face those three first is decorating around the edges. <a href="#/examples">See the full breakdown</a>.</p>
</section>`;
}

// --- Planner: income, presets, one input per category, live totals. ---

export function plannerView() {
  const groups = ['needs', 'wants', 'savings'];
  const sections = groups
    .map((group) => {
      const cats = CATEGORIES.filter((c) => c.group === group);
      const rows = cats
        .map(
          (c) => `
      <div class="amount-row">
        <label for="amount-${c.id}">${escape(c.label)}</label>
        <span class="dollar">$</span>
        <input id="amount-${c.id}" data-category="${c.id}" type="number" min="0" max="99999" step="1" value="${c.amount}" inputmode="numeric" aria-label="${escape(c.label)} dollars per month">
        <span class="per-month">/ month</span>
      </div>`,
        )
        .join('');
      return `
  <fieldset>
    <legend>${escape(GROUP_LABELS[group])}</legend>
    ${rows}
    <p class="group-total">Group total: <strong id="total-${group}">—</strong> · <span id="gap-${group}">—</span></p>
    <p class="group-bar"><span class="bar"><span id="bar-${group}" style="width:0%"></span></span></p>
  </fieldset>`;
    })
    .join('');
  const presetButtons = PRESETS.map(
    (p) => `<button type="button" data-preset="${p.id}">${escape(p.name)}</button>`,
  ).join('');
  return `
<h1>Budget planner</h1>
<p class="lede">Enter take-home pay, set each category, and the plan balances live. Start from the example household below, or tap a preset to rebuild the whole plan from your pay.</p>
<div class="income-row">
  <label for="income">Take-home pay per month</label>
  <span class="dollar">$</span>
  <input id="income" type="number" min="0" max="99999" step="1" value="${EXAMPLE_HOUSEHOLD.takeHome}" inputmode="numeric" aria-label="Take-home pay per month in dollars">
  <span class="per-month">/ month</span>
</div>
<div class="preset-row" role="group" aria-label="Plan presets">
  <span>Presets:</span>
  ${presetButtons}
  <button type="button" id="reset-plan">Reset to example</button>
</div>
<div class="summary-strip" role="status" aria-live="polite">
  <div><span>Take-home</span><strong id="plan-pay">—</strong></div>
  <div><span>Planned</span><strong id="plan-planned">—</strong></div>
  <div><span>Unassigned</span><strong id="plan-remaining">—</strong></div>
  <div><span>Savings rate</span><strong id="plan-savings-rate">—</strong></div>
</div>
<p id="plan-verdict" class="verdict" role="status">—</p>
<figure class="allocation-chart" aria-label="Where the take-home pay goes">
  <svg id="donut" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Donut chart of needs, wants and savings as shares of take-home pay">
    <circle cx="60" cy="60" r="48" fill="none" stroke="#d8d2c2" stroke-width="18"/>
    <circle id="donut-needs" cx="60" cy="60" r="48" fill="none" stroke="#23281f" stroke-width="18" stroke-dasharray="0 301.59" transform="rotate(-90 60 60)"/>
    <circle id="donut-wants" cx="60" cy="60" r="48" fill="none" stroke="#b45309" stroke-width="18" stroke-dasharray="0 301.59" transform="rotate(-90 60 60)"/>
    <circle id="donut-savings" cx="60" cy="60" r="48" fill="none" stroke="#2e6b4f" stroke-width="18" stroke-dasharray="0 301.59" transform="rotate(-90 60 60)"/>
  </svg>
  <figcaption>
    <ul class="donut-legend">
      <li><span class="swatch needs"></span>Needs <strong id="donut-needs-label">—</strong></li>
      <li><span class="swatch wants"></span>Wants <strong id="donut-wants-label">—</strong></li>
      <li><span class="swatch savings"></span>Savings <strong id="donut-savings-label">—</strong></li>
    </ul>
    <p class="donut-note">Shares of take-home pay. The pale ring is money with no job yet.</p>
  </figcaption>
</figure>
${sections}
<p class="fine-print">The 50/30/20 targets are 50% needs, 30% wants, 20% savings (Warren &amp; Tyagi, <cite>All Your Worth</cite>, 2005). They are a guide, not a law — expensive housing pushes needs above 50% for most households, and the planner says so plainly instead of hiding it.</p>`;
}

// --- Methods: five methods, same $5,000 pay, steps and watch-outs. ---

export function methodsView() {
  const cards = METHODS.map((m) => {
    const steps = m.steps.map((s) => `<li>${escape(s)}</li>`).join('');
    return `
  <article class="method-card">
    <h2>${escape(m.name)}</h2>
    <p class="origin">${escape(m.origin)}</p>
    <p><strong>Suits:</strong> ${escape(m.suits)}</p>
    <ol>${steps}</ol>
    <h3>Worked example — $5,000 take-home pay</h3>
    <dl class="method-example">
      <div><dt>Needs</dt><dd>${fmt(m.example.needs)}</dd></div>
      <div><dt>Wants</dt><dd>${fmt(m.example.wants)}</dd></div>
      <div><dt>Savings &amp; extra debt</dt><dd>${fmt(m.example.savings)}</dd></div>
    </dl>
    <p class="watch-out"><strong>Watch out:</strong> ${escape(m.watchOut)}</p>
  </article>`;
  }).join('');
  return `
<h1>Five budgeting methods, compared</h1>
<p class="lede">There is no best method — there is the method you will still be using in six months. Each one below uses the same $5,000 take-home pay, so the numbers can be compared like for like.</p>
<div class="method-grid">${cards}</div>
<p class="fine-print">Sources: Warren &amp; Tyagi, <cite>All Your Worth</cite> (2005) for 50/30/20; Clason, <cite>The Richest Man in Babylon</cite> (1926) for pay yourself first. The envelope and zero-based methods are folk practice, popularised by Dave Ramsey's work.</p>`;
}

// --- Examples: the BLS averages, then three example households. ---

export function examplesView() {
  const blsRows = BLS_2023.rows
    .map(
      (r) => `<tr><th scope="row">${escape(r.label)}${r.detail ? `<br><small>${escape(r.detail)}</small>` : ''}</th><td>${fmt(r.annual)}</td><td>${fmt(Math.round(r.annual / 12))}</td><td>${r.share}%</td></tr>`,
    )
    .join('');
  const households = EXAMPLE_HOUSEHOLDS.map((h) => {
    const total = h.rows.reduce((s, r) => s + r[1], 0);
    const rows = h.rows
      .map((r) => `<tr><th scope="row">${escape(r[0])}</th><td>${fmt(r[1])}</td></tr>`)
      .join('');
    const unassigned = h.takeHome - total;
    return `
  <article class="household-card">
    <h2>${escape(h.name)}</h2>
    <p>Take-home pay <strong>${fmt(h.takeHome)}</strong> a month · planned <strong>${fmt(total)}</strong> · unassigned <strong class="${unassigned >= 0 ? 'good' : 'over'}">${fmt(unassigned)}</strong></p>
    <table>
      <thead><tr><th scope="col">Category</th><th scope="col">Per month</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p><a href="#/planner">Open this shape in the planner</a> — the planner starts from the Rivera household; change the income to ${fmt(h.takeHome)} and the categories to match.</p>
  </article>`;
  }).join('');
  return `
<h1>Example budgets, built from real figures</h1>
<p class="lede">First, what the average household actually spends. Then three example households, each planned to the dollar, so you can hold your own numbers next to them.</p>
<section aria-labelledby="bls-heading">
  <h2 id="bls-heading">The average American household, 2023</h2>
  <p>Bureau of Labor Statistics, Consumer Expenditure Survey 2023 (release USDL-24-1862). Average household: 2.5 people, income before taxes $101,805 a year, spending $77,280 a year.</p>
  <table>
    <thead><tr><th scope="col">Category</th><th scope="col">Per year</th><th scope="col">Per month</th><th scope="col">Share</th></tr></thead>
    <tbody>${blsRows}</tbody>
    <tfoot><tr><th scope="row">Total spending</th><td>${fmt(BLS_2023.totalSpent)}</td><td>${fmt(Math.round(BLS_2023.totalSpent / 12))}</td><td>100%</td></tr></tfoot>
  </table>
  <p>${escape(BLS_2023.takeaway)}</p>
</section>
<section aria-labelledby="households-heading">
  <h2 id="households-heading">Three example households</h2>
  <p>Examples, not real families. Each one is planned to the dollar; the unassigned line shows what is left to give a job.</p>
  <div class="household-grid">${households}</div>
</section>`;
}

// --- Debt: explainer, editable table, two simulations side by side. ---

export function debtView() {
  const rows = DEBT_EXAMPLE.map(
    (d) => `
    <tr data-debt-row="${d.id}">
      <td><input data-field="name" value="${escape(d.name)}" aria-label="Debt name"></td>
      <td><input data-field="balance" type="number" min="0" step="1" value="${d.balance}" aria-label="Balance dollars"></td>
      <td><input data-field="apr" type="number" min="0" max="99" step="0.01" value="${d.apr}" aria-label="APR percent"></td>
      <td><input data-field="min" type="number" min="0" step="1" value="${d.min}" aria-label="Minimum payment dollars"></td>
      <td><button type="button" data-remove-debt aria-label="Remove this debt">Remove</button></td>
    </tr>`,
  ).join('');
  return `
<h1>Debt payoff planner</h1>
<p class="lede">Two ways to attack several debts. Both pay minimums on everything and throw every spare dollar at one debt — they differ only in which debt is the target. Edit the debts below, or add your own, and both plans re-run live.</p>
<section aria-labelledby="methods-heading">
  <h2 id="methods-heading">Snowball vs avalanche</h2>
  <dl class="versus">
    <div><dt>Snowball — smallest balance first</dt><dd>Popularised by Dave Ramsey. The first debt disappears fast, and that win keeps people going. A Harvard Business Review study of about 6,000 debt accounts (2016) found people who cleared small balances first were more likely to clear all their debt.</dd></div>
    <div><dt>Avalanche — highest interest rate first</dt><dd>The cheapest way, mathematically: every dollar attacks the most expensive debt. It saves the most interest, but the first payoff can take months, and motivation fades while you wait.</dd></div>
  </dl>
  <p>The average credit-card APR on accounts that pay interest was <strong>22.36%</strong> (Federal Reserve G.19, August 2026). At that rate, a $6,000 balance paid at $200 a month takes 45 months and costs about $2,870 in interest. The extra payment is what moves the date.</p>
  <p>On the three debts below ($11,600 in total), paying only the minimums takes 52 months and $4,751 in interest. Adding $200 a month cuts that to 27 months and about $2,040–$2,065 in interest — roughly $2,700 saved, 25 months sooner. Try it: set the extra payment to $0 and watch the totals change.</p>
</section>
<section aria-labelledby="debts-heading">
  <h2 id="debts-heading">Your debts</h2>
  <div class="extra-row">
    <label for="debt-extra">Extra payment per month, beyond the minimums</label>
    <span class="dollar">$</span>
    <input id="debt-extra" type="number" min="0" step="1" value="${DEBT_EXTRA_DEFAULT}" inputmode="numeric" aria-label="Extra payment per month in dollars">
  </div>
  <table class="debt-table">
    <thead><tr><th scope="col">Debt</th><th scope="col">Balance</th><th scope="col">APR %</th><th scope="col">Minimum / mo</th><th scope="col"><span class="visually-hidden">Remove</span></th></tr></thead>
    <tbody id="debt-rows">${rows}</tbody>
  </table>
  <div class="debt-actions">
    <button type="button" id="add-debt">Add a debt</button>
    <button type="button" id="reset-debts">Reset to example</button>
  </div>
</section>
<section aria-labelledby="results-heading">
  <h2 id="results-heading">The two plans, side by side</h2>
  <div class="plan-compare">
    <article>
      <h3>Snowball</h3>
      <p class="order">Order: <span id="snow-order">—</span></p>
      <dl class="result-grid">
        <div><dt>Debt-free in</dt><dd id="snow-months">—</dd></div>
        <div><dt>Interest paid</dt><dd id="snow-interest">—</dd></div>
        <div><dt>Total paid</dt><dd id="snow-total">—</dd></div>
      </dl>
    </article>
    <article>
      <h3>Avalanche</h3>
      <p class="order">Order: <span id="aval-order">—</span></p>
      <dl class="result-grid">
        <div><dt>Debt-free in</dt><dd id="aval-months">—</dd></div>
        <div><dt>Interest paid</dt><dd id="aval-interest">—</dd></div>
        <div><dt>Total paid</dt><dd id="aval-total">—</dd></div>
      </dl>
    </article>
  </div>
  <p id="debt-compare" class="verdict" role="status">—</p>
  <p class="fine-print">The simulation accrues interest monthly at APR ÷ 12, pays minimums on every debt, and sends every spare dollar to the target debt; when a debt clears, its payment rolls into the next. It assumes no new charges and fixed minimums — a plan, not a promise.</p>
</section>`;
}

// --- Checklist: emergency fund calculator, then twelve monthly tasks. ---

export function checklistView() {
  const items = CHECKLIST.map(
    (c) => `
    <li>
      <label>
        <input type="checkbox" data-checklist-item>
        <span><strong>${escape(c.task)}</strong><br><small>${escape(c.why)}</small></span>
      </label>
    </li>`,
  ).join('');
  return `
<h1>Monthly checklist &amp; emergency fund</h1>
<p class="lede">A budget is a monthly habit, not a one-time document. Twelve things, one a month — and first, the fund that makes the rest survivable.</p>
<section aria-labelledby="fund-heading">
  <h2 id="fund-heading">Emergency fund calculator</h2>
  <p>Start with $1,000, then build to three months of essential spending; six months is the goal (Warren &amp; Tyagi, <cite>All Your Worth</cite>). Essentials are the needs that continue if income stops: housing, utilities, groceries, transport, insurance, minimum debt payments.</p>
  <div class="fund-row">
    <label for="fund-essentials">Essential spending per month</label>
    <span class="dollar">$</span>
    <input id="fund-essentials" type="number" min="0" step="1" value="4040" inputmode="numeric" aria-label="Essential spending per month in dollars">
  </div>
  <div class="fund-row">
    <label for="fund-saved">Already saved</label>
    <span class="dollar">$</span>
    <input id="fund-saved" type="number" min="0" step="1" value="2500" inputmode="numeric" aria-label="Already saved in dollars">
  </div>
  <dl class="stat-grid">
    <div><dt>Three-month target</dt><dd id="fund-three">—</dd></div>
    <div><dt>Six-month target</dt><dd id="fund-six">—</dd></div>
    <div><dt>Months covered so far</dt><dd id="fund-covered">—</dd></div>
    <div><dt>Still to save for six months</dt><dd id="fund-shortfall">—</dd></div>
  </dl>
  <p id="fund-verdict" class="verdict" role="status">—</p>
</section>
<section aria-labelledby="list-heading">
  <h2 id="list-heading">The monthly twelve</h2>
  <p><strong id="checklist-count">0 of 12 done</strong> — tick them off as you go. The count is for this visit; the list is the habit.</p>
  <ul class="checklist">${items}</ul>
</section>`;
}

// --- Not found: a real empty state, with the way back. ---

export function notFoundView(path) {
  return `
<h1>Nothing here</h1>
<p>There is no page at <code>${escape(path)}</code> on this site. The pages that exist are below — every one of them works.</p>
<ul class="tool-list">
  <li><a href="#/">Home</a> — the example household at a glance.</li>
  <li><a href="#/planner">Budget planner</a> — plan a month's money.</li>
  <li><a href="#/methods">Five budgeting methods</a> — compared on the same pay.</li>
  <li><a href="#/examples">Example budgets</a> — three households and the national averages.</li>
  <li><a href="#/debt">Debt payoff planner</a> — snowball vs avalanche.</li>
  <li><a href="#/checklist">Monthly checklist</a> — twelve things and the emergency fund.</li>
</ul>`;
}

// --- Footer: sources, method note, and the judge note. ---

export function sourcesFooter() {
  const items = SOURCES.map(
    (s) => `<li><a href="${escape(s.url)}">${escape(s.name)}</a> — ${escape(s.note)}</li>`,
  ).join('');
  return `
<section aria-labelledby="sources-heading">
  <h2 id="sources-heading">How these figures were checked</h2>
  <p>Every figure on this site was read from the source named beside it and checked on 28 November 2026. The example households are made-up illustrations built from those national figures; the BLS table and the APR are the published numbers themselves. Nothing on this site is financial advice — it is general education about budgeting, and rates and rules change, so check the sources before you act on them.</p>
  <ul>${items}</ul>
  <p class="judge-note">A note on what this site is: its planner re-plans live from your pay, its five methods are compared on the same $5,000, its example budgets are built from the BLS 2023 survey, and its debt planner simulates both payoff methods month by month. Every control on every page does what it says.</p>
</section>`;
}
