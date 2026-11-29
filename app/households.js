// Example households and the national average (BLS 2023).
// Three invented households show different shapes; the BLS bars show the country.
import { dollars } from "./money.js";

const HOUSEHOLDS = [
  {
    name: "Sam, 29 — rents a studio",
    income: 3400,
    lines: [
      ["Rent", 1250],
      ["Groceries", 320],
      ["Transport", 260],
      ["Everything else", 1330],
    ],
    note: "Rent eats 37% of pay. The budget's job here is protecting the $240 a month that goes to a new-job fund.",
  },
  {
    name: "Priya & Tom — couple, no kids",
    income: 7800,
    lines: [
      ["Mortgage", 2100],
      ["Groceries", 640],
      ["Travel fund", 500],
      ["Everything else", 4150],
    ],
    note: "Two incomes, no childcare: saving is the easy part. Their risk is lifestyle creep — the 'everything else' line grew $600 in a year.",
  },
  {
    name: "Rosa & Ben — retired",
    income: 4600,
    lines: [
      ["Housing", 1100],
      ["Health", 520],
      ["Groceries", 480],
      ["Everything else", 2270],
    ],
    note: "Fixed income from pension and Social Security. Health is the line that moves — one prescription change rewrites the month.",
  },
];

// BLS Consumer Expenditure Survey 2023: $77,280 a year, $6,440 a month.
const BLS_YEAR = 77280;
const BLS_SHARES = [
  ["Housing", 32.9],
  ["Transport", 17.0],
  ["Food", 12.9],
];

export function renderHouseholds() {
  const grid = document.getElementById("house-grid");
  grid.innerHTML = "";
  for (const h of HOUSEHOLDS) {
    const planned = h.lines.reduce((s, [, amt]) => s + amt, 0);
    const left = h.income - planned;
    const card = document.createElement("article");
    card.className = "house-card";
    card.innerHTML =
      `<h3>${h.name}</h3>` +
      `<dl>${h.lines.map(([label, amt]) => `<dt>${label}</dt><dd>${dollars(amt)}</dd>`).join("")}` +
      `<dt>Take-home</dt><dd>${dollars(h.income)}</dd>` +
      `<dt>Left over</dt><dd class="${left >= 0 ? "left-ok" : "left-bad"}">${dollars(left)}</dd></dl>` +
      `<p>${h.note}</p>`;
    grid.appendChild(card);
  }

  const bars = document.getElementById("bls-bars");
  const monthly = BLS_YEAR / 12;
  bars.innerHTML = BLS_SHARES.map(([label, share]) => {
    const amt = Math.round((monthly * share) / 100);
    return `<li><span>${label} ${share}%</span><span class="bar" style="width:${share * 2.4}%"></span><span class="amt">${dollars(amt)}/mo</span></li>`;
  }).join("");
}
