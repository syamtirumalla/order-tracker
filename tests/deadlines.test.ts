import { strict as assert } from "node:assert";
import { test } from "node:test";
import { addWorkingDays, deadlineStatus, dueDate, TODAY } from "../lib/deadlines.ts";

test("count from the next weekday, including for weekend receipts", () => {
  for (const start of ["2027-01-08", "2027-01-09", "2027-01-10"]) {
    assert.equal(addWorkingDays(start, 1), TODAY);
  }
  assert.equal(addWorkingDays(TODAY, 1), "2027-01-12");
});

test("weekday holidays count across the year boundary", () => {
  assert.equal(addWorkingDays("2026-12-31", 1), "2027-01-01");
});

test("all three services use their own working-day targets", () => {
  assert.equal(dueDate("2026-12-24", "POLICE_CERT"), "2027-01-07");
  assert.equal(dueDate("2026-12-31", "APOSTILLE"), TODAY);
  assert.equal(dueDate("2027-01-08", "FINGERPRINT"), "2027-01-13");
});

test("Saturday receipt starts a ten-day target on Monday", () => {
  assert.equal(dueDate("2027-01-02", "POLICE_CERT"), "2027-01-15");
});

test("late ends before today and risk includes the second working day", () => {
  assert.equal(deadlineStatus("2027-01-08", "ISSUED"), "late");
  assert.equal(deadlineStatus(TODAY, "DOCS_CHECKED"), "at risk");
  assert.equal(deadlineStatus("2027-01-12", "RECEIVED"), "at risk");
  assert.equal(deadlineStatus("2027-01-13", "RECEIVED"), "at risk");
  assert.equal(deadlineStatus("2027-01-14", "RECEIVED"), null);
});

test("a Friday risk window includes Tuesday but excludes Wednesday", () => {
  const friday = "2027-01-08";
  assert.equal(deadlineStatus("2027-01-12", "SUBMITTED", friday), "at risk");
  assert.equal(deadlineStatus("2027-01-13", "SUBMITTED", friday), null);
});

test("held orders can be late or at risk", () => {
  assert.equal(deadlineStatus("2027-01-06", "ON_HOLD"), "late");
  assert.equal(deadlineStatus(TODAY, "ON_HOLD"), "at risk");
});

test("delivered orders never get a deadline warning", () => {
  assert.equal(deadlineStatus("2026-12-30", "DELIVERED"), null);
  assert.equal(deadlineStatus(TODAY, "DELIVERED"), null);
});

test("reject impossible dates instead of rolling into the next month", () => {
  assert.throws(() => dueDate("2027-02-29", "APOSTILLE"), RangeError);
  assert.equal(addWorkingDays("2028-02-28", 1), "2028-02-29");
});
