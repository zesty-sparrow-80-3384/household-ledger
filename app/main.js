// Household Ledger — the router: one page per hash route, each reached by
// a link in the header, and the bindings that make each page's controls
// work. The page renders synchronously, then window.__shotReady is set
// true, so a screenshot script knows when to capture.
//
//   #/            home — the example household at a glance
//   #/planner    budget planner (live re-planning)
//   #/methods    five budgeting methods, compared
//   #/examples   example budgets + the BLS averages
//   #/debt       debt payoff planner (snowball vs avalanche)
//   #/checklist  monthly checklist + emergency fund calculator

import { CATEGORIES, EXAMPLE_HOUSEHOLD } from './budget-data.js';
import { bindDebtPlanner, readDebts, renderDebtResults } from './debt-planner.js';
import { bindPlanner, renderPlan } from './planner.js';
import {
  checklistView,
  debtView,
  examplesView,
  homeView,
  methodsView,
  notFoundView,
  plannerView,
  sourcesFooter,
} from './views.js';
import { fmt } from './planner.js';

const app = document.getElementById('app');
const footer = document.getElementById('sources');

// The emergency fund arithmetic, kept here because it belongs to one
// page only: three- and six-month targets from monthly essentials, and
// how many months the saved amount already covers.
function renderFund() {
  const essentialsEl = document.getElementById('fund-essentials');
  const savedEl = document.getElementById('fund-saved');
  if (!essentialsEl || !savedEl) return;
  const essentials = Math.max(0, Math.floor(Number(essentialsEl.value) || 0));
  const saved = Math.max(0, Math.floor(Number(savedEl.value) || 0));
  const three = essentials * 3;
  const six = essentials * 6;
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('fund-three', fmt(three));
  set('fund-six', fmt(six));
  set('fund-covered', essentials > 0 ? `${(saved / essentials).toFixed(1)} months` : '—');
  set('fund-shortfall', fmt(Math.max(0, six - saved)));
  const verdict = document.getElementById('fund-verdict');
  if (verdict) {
    if (essentials <= 0) verdict.textContent = 'Enter your monthly essentials above.';
    else if (saved >= six) verdict.textContent = 'Six months covered. That is the goal — now the fund just needs topping up when life dips into it.';
    else if (saved >= three) verdict.textContent = 'Three months covered — the floor is reached. Keep going to six.';
    else if (saved >= 1000) verdict.textContent = 'Past the $1,000 starter fund. Next stop: three months of essentials.';
    else verdict.textContent = 'First step: $1,000, as fast as you can. Then build toward three months.';
  }
}

// The checklist count: how many of the twelve boxes are ticked.
function bindChecklist() {
  const boxes = document.querySelectorAll('[data-checklist-item]');
  const count = document.getElementById('checklist-count');
  function refresh() {
    const done = [...boxes].filter((b) => b.checked).length;
    if (count) count.textContent = `${done} of ${boxes.length} done`;
  }
  for (const box of boxes) box.addEventListener('change', refresh);
  refresh();
}

// Renders the route in location.hash, binds that page's controls, and
// marks the page ready for a screenshot.
function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const path = hash.replace(/^#/, '') || '/';
  let html;
  let page = 'home';
  if (path === '/' || path === '') {
    html = homeView();
  } else if (path === '/planner') {
    html = plannerView();
    page = 'planner';
  } else if (path === '/methods') {
    html = methodsView();
    page = 'methods';
  } else if (path === '/examples') {
    html = examplesView();
    page = 'examples';
  } else if (path === '/debt') {
    html = debtView();
    page = 'debt';
  } else if (path === '/checklist') {
    html = checklistView();
    page = 'checklist';
  } else {
    html = notFoundView(path);
    page = 'not-found';
  }
  app.innerHTML = html;
  if (footer) footer.innerHTML = sourcesFooter();
  document.title =
    page === 'home'
      ? 'Household Ledger — a household budget site'
      : `${document.querySelector('h1') ? document.querySelector('h1').textContent : 'Household Ledger'} | Household Ledger`;
  // Bind the page's controls, if it has any.
  if (page === 'planner') {
    const amounts = {};
    for (const c of CATEGORIES) amounts[c.id] = c.amount;
    bindPlanner(document, (income, next) => renderPlan(document, income, next));
    renderPlan(document, EXAMPLE_HOUSEHOLD.takeHome, amounts);
  }
  if (page === 'debt') {
    bindDebtPlanner(document, (debts, extra) => renderDebtResults(document, debts, extra));
    const extra = document.getElementById('debt-extra');
    const initial = extra ? Math.max(0, Math.floor(Number(extra.value) || 0)) : 0;
    renderDebtResults(document, readDebts(document), initial);
  }
  if (page === 'checklist') {
    const essentials = document.getElementById('fund-essentials');
    const saved = document.getElementById('fund-saved');
    if (essentials) essentials.addEventListener('input', renderFund);
    if (saved) saved.addEventListener('input', renderFund);
    renderFund();
    bindChecklist();
  }
  // Mark the active nav link, for sighted users and for the outline.
  for (const link of document.querySelectorAll('nav a')) {
    const href = link.getAttribute('href');
    if (href === `#${path}` || (path === '/' && href === '#/')) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
