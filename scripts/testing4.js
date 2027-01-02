const { configDotenv } = require("dotenv");
configDotenv();
const mongoose = require("mongoose");
const AllFund = require("../models/AllFund");
const fundOwnership = require("./fundOwnership");

async function syncFundTotals() {
  const ownerFor = await fundOwnership(AllFund);
  let page = 0;
  let hasMore = true;
  while (hasMore) {
    console.log(`--- Page ${page} ---`);
    const res = await fetch(
      `https://donate.utq.org.sa/api/v1/orders/report/goals?page=${page}&ts=1777150800-${Math.ceil(Date.now() / 1000)}`,
      {
        method: "get",
        headers: { k: process.env.DONATE_API_KEY },
      }
    );
    const json = await res.json();
    hasMore = Boolean(json.hasMore);

    const results = Array.isArray(json.items) ? json.items : [];
    const now = new Date();

    const ops = results.map((g) => ({
      updateOne: {
        filter: { id: Number(g.pk), client_id: ownerFor(g.pk, Number(g.goal_creator)) },
        update: {
          $set: {
            currentTotal: Number(g.total) || 0,
            orderCount: Number(g.order_count) || 0,
            updatedAt: now,
          },
        },
      },
    }));

    if (ops.length) {
      const result = await AllFund.bulkWrite(ops, { timestamps: false });
      console.log("Updated funds:", {
        page,
        matched: result.matchedCount,
        modified: result.modifiedCount,
        total: results.length,
      });
    } else {
      console.log("No results returned from API for page", page);
    }
    page++;
  }
}

if (require.main === module) {
  (async () => {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("MongoDB connected");
      await syncFundTotals();
    } catch (err) {
      console.error(err);
    } finally {
      await mongoose.disconnect();
    }
  })();
}

module.exports = syncFundTotals;
