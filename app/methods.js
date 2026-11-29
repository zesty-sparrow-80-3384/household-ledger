// Five budgeting methods, all worked out on the same $6,150 take-home pay.
// Each method is one card: its split in dollars, a one-line verdict, and who it suits.
import { dollars } from "./money.js";
import { STORY } from "./story.js";

const METHODS = [
  {
    name: "50 / 30 / 20 rule",
    tag: "The classic split",
    split: (pay) => [
      ["Needs", Math.round(pay * 0.5)],
      ["Wants", Math.round(pay * 0.3)],
      ["Saving & debt", Math.round(pay * 0.2)],
    ],
    verdict: "$3,075 needs, $1,845 wants, $1,230 saved. Simple — but the Okafors' real needs run $4,935, so this split would force cuts they cannot make.",
    suits: "Best for: a household whose needs already fit inside half its pay.",
  },
  {
    name: "Zero-based budget",
    tag: "Every dollar has a job",
    split: (pay) => [
      ["Needs", 4935],
      ["Wants", 815],
      ["Saving", 400],
    ],
    verdict: "All $6,150 assigned, $0 left unplanned — this is the Okafor plan with takeout fixed at $140. Nothing leaks, because nothing is unassigned.",
    suits: "Best for: anyone whose month keeps leaking $100 they cannot find.",
  },
  {
    name: "Pay yourself first",
    tag: "Save before you spend",
    split: (pay) => [
      ["Saved on payday", Math.round(pay * 0.1)],
      ["Everything else", pay - Math.round(pay * 0.1)],
    ],
    verdict: "$615 leaves for savings the morning pay lands; the household then lives on $5,535. Saving stops being what is left over — because it never is.",
    suits: "Best for: people who save reliably only when it happens automatically.",
  },
  {
    name: "Envelope method",
    tag: "Cash for the leaky lines",
    split: (pay) => [
      ["Cash envelopes", 1380],
      ["Bills by transfer", pay - 1380],
    ],
    verdict: "$1,380 in cash envelopes — groceries $720, takeout $140, fun $210, household $160, clothing $150. When an envelope is empty, that spending stops.",
    suits: "Best for: the categories that always overshoot — usually food and fun.",
  },
  {
    name: "80 / 20 rule",
    tag: "The lightest-touch plan",
    split: (pay) => [
      ["Spend freely", Math.round(pay * 0.8)],
      ["Save", Math.round(pay * 0.2)],
    ],
    verdict: "$4,920 to spend however you like, $1,230 saved, no categories to track. It works only if the $4,920 truly covers the month — for the Okafors it does not.",
    suits: "Best for: high earners with simple spending and no debt.",
  },
];

export function renderMethods() {
  const grid = document.getElementById("method-grid");
  const pay = STORY.income;
  grid.innerHTML = "";
  for (const m of METHODS) {
    const card = document.createElement("article");
    card.className = "method-card";
    const split = m.split(pay);
    card.innerHTML =
      `<h3>${m.name}</h3><span class="tag">${m.tag}</span>` +
      `<p class="split">${split.map(([label, amt]) => `<b>${label}: ${dollars(amt)}</b>`).join("")}</p>` +
      `<p>${m.verdict}</p><p><strong>${m.suits}</strong></p>`;
    grid.appendChild(card);
  }
}
