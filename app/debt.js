// Debt payoff planner: snowball vs avalanche, simulated month by month.
// Minimum payments go to every card; the extra payment goes to one target card
// (smallest balance for snowball, highest APR for avalanche) until it is gone,
// then rolls to the next. Interest is charged monthly at APR/12.
import { dollars } from "./money.js";
import { monthlyInterest } from "./money.js";

export const DEBTS = [
  { name: "Store Card", balance: 900, apr: 27.99, min: 35 },
  { name: "Everyday Card", balance: 2400, apr: 24.99, min: 60 },
  { name: "Credit Union Card", balance: 1800, apr: 19.99, min: 45 },
];

function simulate(debts, extra, order) {
  const live = debts.map((d) => ({ ...d }));
  const mins = live.reduce((s, d) => s + d.min, 0);
  let months = 0;
  let interest = 0;
  const payoffOrder = [];
  while (live.some((d) => d.balance > 0.005) && months < 600) {
    months += 1;
    for (const d of live) {
      if (d.balance <= 0) continue;
      const charge = monthlyInterest(d.balance, d.apr);
      interest += charge;
      d.balance += charge;
    }
    let pool = mins + extra;
    // Minimums first, in the given order.
    for (const d of live) {
      if (d.balance <= 0 || pool <= 0) continue;
      const pay = Math.min(d.min, d.balance, pool);
      d.balance -= pay;
      pool -= pay;
      if (d.balance <= 0.005 && !payoffOrder.includes(d.name)) payoffOrder.push(d.name);
    }
    // Then the extra goes to the first unpaid card in the strategy order.
    const ranked = [...live].sort(order);
    for (const d of ranked) {
      if (d.balance <= 0 || pool <= 0) continue;
      const pay = Math.min(pool, d.balance);
      d.balance -= pay;
      pool -= pay;
      if (d.balance <= 0.005) payoffOrder.push(d.name);
    }
    // Any pool left over (a card cleared mid-month) rolls to the next card.
    for (const d of ranked) {
      if (d.balance <= 0 || pool <= 0) continue;
      const pay = Math.min(pool, d.balance);
      d.balance -= pay;
      pool -= pay;
      if (d.balance <= 0.005 && !payoffOrder.includes(d.name)) payoffOrder.push(d.name);
    }
  }
  return { months, interest: Math.round(interest), order: payoffOrder };
}

const snowballOrder = (a, b) => a.balance - b.balance;
const avalancheOrder = (a, b) => b.apr - a.apr;

function cardHtml(title, result, monthly) {
  return `<h3>${title}</h3>` +
    `<p>Debt-free in <span class="big">${result.months} months</span></p>` +
    `<p>Total interest: <strong>${dollars(result.interest)}</strong><br>` +
    `Monthly payment: <strong>${dollars(monthly)}</strong></p>` +
    `<p>Cards cleared in this order:</p><ol>` +
    result.order.map((name) => `<li>${name}</li>`).join("") +
    `</ol>`;
}

export function renderDebt() {
  const slider = document.getElementById("extra-slider");
  const label = document.getElementById("extra-label");

  const rows = document.getElementById("debt-rows");
  rows.innerHTML = DEBTS.map(
    (d) => `<tr><td>${d.name}</td><td>${dollars(d.balance)}</td><td>${d.apr}%</td><td>${dollars(d.min)}</td></tr>`
  ).join("");

  function refresh() {
    const extra = Number(slider.value);
    label.textContent = dollars(extra);
    const mins = DEBTS.reduce((s, d) => s + d.min, 0);
    const snow = simulate(DEBTS, extra, snowballOrder);
    const aval = simulate(DEBTS, extra, avalancheOrder);
    document.getElementById("snowball-card").innerHTML = cardHtml(
      "Snowball — smallest balance first", snow, mins + extra
    );
    document.getElementById("avalanche-card").innerHTML = cardHtml(
      "Avalanche — highest APR first", aval, mins + extra
    );
    const winner = document.getElementById("debt-winner");
    if (aval.interest < snow.interest) {
      winner.innerHTML = `Avalanche wins here by <strong>${dollars(snow.interest - aval.interest)}</strong> less interest` +
        ` (${snow.months - aval.months === 0 ? "same payoff month" : (snow.months - aval.months) + " month(s) sooner"}). ` +
        `Snowball's edge is psychological: the first card dies sooner, which keeps people going — the HBR 2016 study of about 6,000 accounts found focusing on the smallest balance helps people clear debt faster in practice.`;
    } else if (snow.interest < aval.interest) {
      winner.textContent = "Snowball wins here on interest too — rare, but it happens when the balances line up that way.";
    } else {
      winner.textContent = "Both methods cost the same interest here; snowball still clears the first card sooner.";
    }
  }

  slider.addEventListener("input", refresh);
  refresh();
}
