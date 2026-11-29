// Monthly checklist and emergency-fund calculator.
// Checklist state lives in the page only; the fund maths is live from the inputs.
import { dollars } from "./money.js";

const CHECKS = [
  "Pay rent or mortgage on the 1st — before anything else",
  "Move savings out on payday, not at month's end",
  "Check every card balance against the plan",
  "Meal-plan the week — groceries beat takeout by $180 here",
  "Cancel one subscription you did not open this month",
  "Update the debt tracker with this month's payments",
  "Top up the emergency fund, even by $25",
  "Sit down for 10 minutes and review the month together",
];

export function renderChecklist() {
  const list = document.getElementById("todo-list");
  list.innerHTML = "";
  const boxes = [];
  for (const text of CHECKS) {
    const li = document.createElement("li");
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    const span = document.createElement("span");
    span.textContent = text;
    box.addEventListener("change", () => {
      li.classList.toggle("done", box.checked);
      const done = boxes.filter((b) => b.checked).length;
      document.getElementById("todo-progress").textContent =
        done + " of " + CHECKS.length + " done" +
        (done === CHECKS.length ? " — month closed out." : "");
    });
    label.append(box, span);
    li.appendChild(label);
    list.appendChild(li);
    boxes.push(box);
  }

  let months = 6;
  const essentials = document.getElementById("essentials-input");
  const save = document.getElementById("fund-save-input");

  function refreshFund() {
    const need = Math.max(0, Number(essentials.value) || 0);
    const perMonth = Math.max(0, Number(save.value) || 0);
    const target = need * months;
    document.getElementById("fund-target").textContent = dollars(target);
    const starterMonths = perMonth > 0 ? Math.ceil(1000 / perMonth) : 0;
    const fullMonths = perMonth > 0 ? Math.ceil(target / perMonth) : 0;
    document.getElementById("fund-time").textContent =
      perMonth > 0
        ? `At ${dollars(perMonth)} a month, the full fund takes ${fullMonths} months. Start with $1,000 first — that takes ${starterMonths} month${starterMonths === 1 ? "" : "s"}.`
        : "Enter a monthly saving amount to see how long the fund takes.";
  }

  document.querySelectorAll(".fund-months button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".fund-months button").forEach((b) => b.classList.remove("on"));
      btn.classList.add("on");
      months = Number(btn.dataset.months);
      refreshFund();
    });
  });
  essentials.addEventListener("input", refreshFund);
  save.addEventListener("input", refreshFund);
  refreshFund();
}
