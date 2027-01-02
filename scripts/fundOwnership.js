// The donation platform keeps the original creator even after a local transfer.
// Resolve both imports against the same (goal, creator) pair, once per run.
async function fundOwnership(AllFund) {
  const transfers = new Map();
  const cursor = AllFund.collection.find(
    { ownershipTransfer: { $exists: true } },
    { projection: { id: 1, ownershipTransfer: 1 } }
  );
  for await (const { id, ownershipTransfer } of cursor) {
    const { from, to } = ownershipTransfer || {};
    if ([id, from, to].every(n => Number.isSafeInteger(n) && n > 0)) {
      transfers.set(id, { from, to });
    }
  }
  return (id, creator) => {
    const transfer = transfers.get(Number(id));
    return transfer && transfer.from === Number(creator) ? transfer.to : creator;
  };
}

module.exports = fundOwnership;

// Keep deployment readiness separate from the timestamp of a completed import.
module.exports.reportReady = (db, scheduled) => db.collection("sync-meta").updateOne(
  { key: scheduled ? "fund-ownership-cron" : "fund-ownership-web" },
  { $set: { version: 1, readyAt: new Date() } },
  { upsert: true }
);
