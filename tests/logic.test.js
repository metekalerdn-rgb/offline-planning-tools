const test = require("node:test"), assert = require("node:assert/strict");
const P = require("../lib/planner.js"), B = require("../lib/budget.js");
const withTasks = (n) => { let s = P.empty(); for (let i = 1; i <= n; i++) s = P.add(s, `t${i}`); return s; };

test("planner ignores blank tasks", () => assert.equal(P.add(P.empty(), "  ").tasks.length, 0));
test("planner allows three open tasks a day", () => {
  let s = withTasks(5); for (const id of [1, 2, 3, 4]) s = P.pick(s, id);
  assert.equal(P.today(s).length, 3);
  s = P.pick(P.finish(s, 1), 4);
  assert.equal(P.openToday(s).length, 3);
});
test("planner skip moves on to the next task", () => {
  let s = P.pick(P.pick(withTasks(2), 1), 2); s = P.skip(s, 1);
  assert.equal(P.current(s).id, 2);
});
test("planner new day keeps unfinished tasks", () => {
  const s = P.newDay(P.finish(P.pick(P.pick(withTasks(3), 1), 2), 1));
  assert.deepEqual(P.later(s).map((t) => t.text), ["t2", "t3"]);
});
test("planner backup round trip, bad data refused", () => {
  assert.equal(P.parse(JSON.stringify(withTasks(2))).tasks.length, 2);
  assert.throws(() => P.parse('{"version":1,"tasks":[{}]}')); assert.throws(() => P.parse("nope"));
});
test("budget reads amounts", () => {
  assert.equal(B.toCents("12,50"), 1250); assert.equal(B.toCents("1 200"), 120000); assert.equal(B.toCents("0.29"), 29);
  for (const bad of ["", "abc", "-5", "1.234"]) assert.equal(B.toCents(bad), null);
});
test("budget counts days across a clock change and refuses bad dates", () => {
  assert.equal(B.daysLeft("2027-03-27", "2027-03-30"), 3);
  assert.equal(B.daysLeft("2027-01-02", "2027-01-02"), null); assert.equal(B.daysLeft("2027-01-02", "2027-02-31"), null);
});
test("budget subtracts unpaid bills only and never goes below zero", () => {
  const s = { ...B.empty(), balance: 100000, nextIncome: "2027-01-11", bills: [{ id: 1, name: "a", amount: 40000, paid: false }, { id: 2, name: "b", amount: 9000, paid: true }] };
  assert.deepEqual(B.summary(s, "2027-01-01"), { unpaid: 40000, free: 60000, days: 10, perDay: 6000 });
  assert.equal(B.summary({ ...s, balance: 100 }, "2027-01-01").perDay, 0);
});
test("budget backup refuses bad data", () => {
  assert.throws(() => B.parse('{"version":1,"bills":[],"balance":-1}'));
  assert.equal(B.parse(JSON.stringify(B.empty())).balance, 0);
});
