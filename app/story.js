// The Okafor story: one invented family's November plan, in 15 categories.
// Take-home $6,150; planned $6,330; the gap is $180 — the whole page's story.
// Group tags: needs / wants / saving — they drive the planner donut.
export const STORY = {
  family: "The Okafor family",
  month: "November 2026",
  income: 6150,
  fixFrom: 320,
  fixTo: 140,
  fixCategory: "Takeout & dining",
};

export const CATEGORIES = [
  { name: "Rent", amount: 1850, group: "needs" },
  { name: "Groceries", amount: 720, group: "needs" },
  { name: "Childcare", amount: 680, group: "needs" },
  { name: "Transport (car + fuel)", amount: 540, group: "needs" },
  { name: "Savings", amount: 400, group: "saving" },
  { name: "Takeout & dining", amount: 320, group: "wants" },
  { name: "Insurance", amount: 310, group: "needs" },
  { name: "Debt payment", amount: 255, group: "needs" },
  { name: "Utilities", amount: 240, group: "needs" },
  { name: "School & activities", amount: 220, group: "wants" },
  { name: "Fun & outings", amount: 210, group: "wants" },
  { name: "Health", amount: 180, group: "needs" },
  { name: "Household goods", amount: 160, group: "needs" },
  { name: "Clothing", amount: 150, group: "wants" },
  { name: "Subscriptions", amount: 95, group: "wants" },
];

export const GROUP_LABELS = {
  needs: "Needs",
  wants: "Wants",
  saving: "Saving & debt payoff",
};

export const GROUP_COLORS = {
  needs: "#1d6b41",
  wants: "#d9a441",
  saving: "#0f766e",
};

export function plannedTotal(cats) {
  return cats.reduce((sum, c) => sum + c.amount, 0);
}

export function groupTotals(cats) {
  const out = { needs: 0, wants: 0, saving: 0 };
  for (const c of cats) out[c.group] += c.amount;
  return out;
}
