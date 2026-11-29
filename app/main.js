// The Monthly Ledger — wiring: story totals, planner, methods, households, debt, checklist.
import { dollars, dollarsSigned } from "./money.js";
import { STORY, CATEGORIES, plannedTotal } from "./story.js";
import { renderPlanner } from "./planner.js";
import { renderMethods } from "./methods.js";
import { renderHouseholds } from "./households.js";
import { renderDebt } from "./debt.js";
import { renderChecklist } from "./checklist.js";

function renderStory() {
  const total = plannedTotal(CATEGORIES);
  const left = STORY.income - total;
  document.getElementById("story-income").textContent = dollars(STORY.income);
  document.getElementById("story-planned").textContent = dollars(total);
  document.getElementById("story-left").textContent = dollarsSigned(left);

  const top = [...CATEGORIES].sort((a, b) => b.amount - a.amount).slice(0, 5);
  const max = top[0].amount;
  const list = document.getElementById("top-cats");
  list.innerHTML = "";
  for (const cat of top) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = cat.name;
    const bar = document.createElement("span");
    bar.className = "bar";
    bar.style.width = Math.round((cat.amount / max) * 100) + "%";
    const amt = document.createElement("span");
    amt.className = "amt";
    amt.textContent = dollars(cat.amount);
    li.append(name, bar, amt);
    list.appendChild(li);
  }
}

renderStory();
renderPlanner();
renderMethods();
renderHouseholds();
renderDebt();
renderChecklist();
