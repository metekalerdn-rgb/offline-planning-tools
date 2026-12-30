// Pure budget logic. Amounts are whole cents, so sums never drift.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Budget = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const empty = () => ({ version: 1, currency: "EUR", balance: 0, nextIncome: "", bills: [] });

  // "12,50", "12.5" and "1 200" are accepted. Returns cents, or null if it is not an amount.
  function toCents(input) {
    const s = String(input).replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    const [whole, frac = ""] = s.split(".");
    const cents = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
    return Number.isSafeInteger(cents) ? cents : null;
  }
  function dayNumber(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.toISOString().slice(0, 10) === iso ? d.getTime() / 86400000 : null;
  }
  // Days to cover, today included, the day of the next income excluded.
  function daysLeft(todayIso, nextIncomeIso) {
    const a = dayNumber(todayIso), b = dayNumber(nextIncomeIso);
    return a === null || b === null || b <= a ? null : b - a;
  }
  function summary(state, todayIso) {
    const unpaid = state.bills.filter((b) => !b.paid).reduce((n, b) => n + b.amount, 0);
    const free = state.balance - unpaid;
    const days = daysLeft(todayIso, state.nextIncome);
    return { unpaid, free, days, perDay: days === null ? null : Math.max(0, Math.floor(free / days)) };
  }
  function parse(json) {
    const d = JSON.parse(json);
    const bad = () => { throw new Error("Not a budget backup"); };
    const amount = (n) => Number.isSafeInteger(n) && n >= 0;
    if (!d || d.version !== 1 || !Array.isArray(d.bills) || !amount(d.balance)) bad();
    const bills = d.bills.map((b, i) => {
      if (!b || typeof b.name !== "string" || !amount(b.amount)) bad();
      return { id: i + 1, name: b.name.slice(0, 80), amount: b.amount, paid: b.paid === true };
    });
    return {
      version: 1,
      currency: ["EUR", "USD", "GBP"].includes(d.currency) ? d.currency : "EUR",
      balance: d.balance,
      nextIncome: dayNumber(d.nextIncome) === null ? "" : d.nextIncome,
      bills,
    };
  }
  return { empty, toCents, daysLeft, summary, parse };
});
