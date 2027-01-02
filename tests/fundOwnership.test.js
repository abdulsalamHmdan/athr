const { test } = require("node:test");
const assert = require("node:assert/strict");
const fundOwnership = require("../scripts/fundOwnership");

test("transfers are scoped to the goal and its original creator", async () => {
  const collection = { find: () => [
    { id: 1, ownershipTransfer: { from: 10, to: 20 } },
    { id: 3, ownershipTransfer: { from: 10, to: null } }
  ] };
  const ownerFor = await fundOwnership({ collection });
  assert.equal(ownerFor(1, "10"), 20);
  assert.equal(ownerFor("1", 10), 20);
  assert.equal(ownerFor(1, 30), 30);
  assert.equal(ownerFor(2, 10), 10);
  assert.equal(ownerFor(3, 10), 10);
  assert.equal(ownerFor(4, null), null);
});

test("sync readiness distinguishes the scheduler from a web-only server", async () => {
  const records = new Map();
  const db = { collection: () => ({
    updateOne: async ({key}, { $set }) => records.set(key, $set)
  }) };
  await fundOwnership.reportReady(db, false);
  assert.equal(records.has("fund-ownership-cron"), false);
  await fundOwnership.reportReady(db, true);
  assert.equal(records.get("fund-ownership-cron").version, 1);
  assert.ok(records.get("fund-ownership-cron").readyAt instanceof Date);
  assert.ok(records.get("fund-ownership-web").readyAt instanceof Date);
});
