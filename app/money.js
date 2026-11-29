// Money helpers: formatting and the small arithmetic every tool on the page shares.
export function dollars(n) {
  const sign = n < 0 ? "−" : "";
  return sign + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
}

export function dollarsSigned(n) {
  if (n === 0) return "$0";
  return (n < 0 ? "−$" : "+$") + Math.abs(Math.round(n)).toLocaleString("en-US");
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

// Monthly interest on a balance at an annual APR given in percent.
export function monthlyInterest(balance, aprPct) {
  return balance * (aprPct / 100 / 12);
}

// Months to clear a single balance at a fixed monthly payment and APR.
// Returns { months, interest } with interest rounded to whole dollars.
export function singleDebtMonths(balance, aprPct, payment) {
  let owed = balance;
  let interest = 0;
  let months = 0;
  while (owed > 0.005 && months < 600) {
    const charge = monthlyInterest(owed, aprPct);
    interest += charge;
    owed += charge;
    const paid = Math.min(payment, owed);
    owed -= paid;
    months += 1;
  }
  return { months, interest: Math.round(interest) };
}
