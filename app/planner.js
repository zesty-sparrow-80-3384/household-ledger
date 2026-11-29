// Live budget planner: editable categories, presets, verdict and donut.
// Reads the story data, renders the category rows, and recomputes on every edit.
import { dollars, dollarsSigned, pct } from "./money.js";
import { STORY, CATEGORIES, GROUP_LABELS, GROUP_COLORS, plannedTotal, groupTotals } from "./story.js";

const state = {
  income: STORY.income,
  cats: CATEGORIES.map((c) => ({ ...c })),
};

// 50/30/20 on the current income, split across the story's own categories.
function presetFifty() {
  const inc = state.income;
  const needs = Math.round(inc * 0.5);
  const wants = Math.round(inc * 0.3);
  const saving = inc - needs - wants;
  return { needs, wants, saving };
}

function applyPreset(kind) {
  if (kind === "current") {
    state.cats = CATEGORIES.map((c) => ({ ...c }));
    state.income = STORY.income;
  } else if (kind === "fifty") {
    const split = presetFifty();
    // Scale the story's groups to the 50/30/20 split, keeping each category's
    // share inside its group.
    const groups = groupTotals(CATEGORIES);
    state.cats = CATEGORIES.map((c) => ({
      ...c,
      amount: Math.round((c.amount / groups[c.group]) * split[c.group]),
    }));
  } else if (kind === "payfirst") {
    // Save 10% first, then scale the rest of the plan to what is left.
    const saving = Math.round(state.income * 0.1);
    const rest = state.income - saving;
    const nonSaving = plannedTotal(CATEGORIES) - 400;
    state.cats = CATEGORIES.map((c) =>
      c.name === "Savings"
        ? { ...c, amount: saving }
        : { ...c, amount: Math.round((c.amount / nonSaving) * rest) }
    );
  }
  renderPlanner();
}

function donutArcs(groups, total) {
  const radius = 80;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  return Object.keys(groups).map((key) => {
    const frac = total > 0 ? groups[key] / total : 0;
    const arc = { key, frac, dash: frac * circ, offset };
    offset += frac * circ;
    return arc;
  });
}

export function renderPlanner() {
  const list = document.getElementById("cat-list");
  const incomeInput = document.getElementById("income-input");
  incomeInput.value = String(state.income);

  list.innerHTML = "";
  for (const cat of state.cats) {
    const row = document.createElement("div");
    row.className = "cat-row";
    const label = document.createElement("label");
    label.textContent = cat.name + " (" + GROUP_LABELS[cat.group].toLowerCase() + ")";
    label.htmlFor = "cat-" + cat.name.replace(/[^a-z0-9]+/gi, "-");
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "5";
    input.id = label.htmlFor;
    input.value = String(cat.amount);
    input.setAttribute("aria-label", cat.name + " monthly amount in dollars");
    input.addEventListener("input", () => {
      cat.amount = Math.max(0, Number(input.value) || 0);
      refreshTotals();
    });
    const share = document.createElement("span");
    share.className = "pct";
    share.dataset.for = cat.name;
    row.append(label, input, share);
    list.appendChild(row);
  }

  incomeInput.oninput = () => {
    state.income = Math.max(0, Number(incomeInput.value) || 0);
    refreshTotals();
  };

  document.querySelectorAll(".preset").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".preset").forEach((b) => b.classList.remove("on"));
      btn.classList.add("on");
      applyPreset(btn.dataset.preset);
    };
  });

  refreshTotals();
}

function refreshTotals() {
  const total = plannedTotal(state.cats);
  const left = state.income - total;
  const groups = groupTotals(state.cats);

  document.getElementById("planner-total").textContent = dollars(total);
  const leftEl = document.getElementById("planner-left");
  leftEl.textContent = dollarsSigned(left);

  const verdict = document.getElementById("planner-verdict");
  if (left < 0) {
    verdict.textContent =
      "Over budget by " + dollars(-left) + " — trim a wants line, or the month ends in the red.";
    verdict.className = "planner-verdict bad";
  } else if (left === 0) {
    verdict.textContent = "Exactly balanced — every dollar has a job, none left over.";
    verdict.className = "planner-verdict good";
  } else {
    verdict.textContent =
      "On track — " + dollars(left) + " left. Send it to savings before it gets spent.";
    verdict.className = "planner-verdict good";
  }

  // Donut: one arc per group, drawn as stroked circle segments.
  const svg = document.getElementById("donut");
  const arcs = donutArcs(groups, total);
  const circ = 2 * Math.PI * 80;
  svg.innerHTML = arcs
    .map(
      (a) =>
        `<circle cx="100" cy="100" r="80" fill="none" stroke="${GROUP_COLORS[a.key]}" ` +
        `stroke-width="34" stroke-dasharray="${a.dash.toFixed(1)} ${(circ - a.dash).toFixed(1)}" ` +
        `stroke-dashoffset="${(-a.offset).toFixed(1)}" transform="rotate(-90 100 100)"/>`
    )
    .join("");
  document.getElementById("donut-pct").textContent =
    pct(total, state.income) + "%";

  const legend = document.getElementById("split-legend");
  legend.innerHTML = Object.keys(groups)
    .map(
      (key) =>
        `<li><span class="swatch" style="background:${GROUP_COLORS[key]}"></span>` +
        `${GROUP_LABELS[key]}<b>${dollars(groups[key])} · ${pct(groups[key], total)}%</b></li>`
    )
    .join("");

  // Per-category share of income, shown beside each row.
  document.querySelectorAll(".pct").forEach((el) => {
    const cat = state.cats.find((c) => c.name === el.dataset.for);
    if (cat) el.textContent = pct(cat.amount, state.income) + "% of pay";
  });
}

export function currentPlan() {
  return { income: state.income, cats: state.cats.map((c) => ({ ...c })) };
}
