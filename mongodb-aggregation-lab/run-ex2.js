db = db.getSiblingDB('sales');
const result = db.transactions.aggregate([
  { $match: { date: { $gte: new Date("2024-01-01") } } },
  { $lookup: { from: "customers", localField: "customer_id", foreignField: "_id", as: "customer" } },
  { $unwind: "$customer" },
  { $group: {
      _id: "$customer._id",
      customerName: { $first: "$customer.name" },
      totalSpent: { $sum: "$amount" },
      transactionCount: { $sum: 1 },
      firstPurchase: { $min: "$date" },
      lastPurchase: { $max: "$date" }
    }
  },
  { $addFields: {
      avgTransaction: { $divide: ["$totalSpent", "$transactionCount"] },
      customerSinceDays: { $divide: [ { $subtract: [new Date(), "$firstPurchase"] }, 1000 * 60 * 60 * 24 ] }
    }
  },
  { $sort: { totalSpent: -1 } },
  { $project: {
      customerName: 1,
      totalSpent: { $round: ["$totalSpent", 2] },
      transactionCount: 1,
      avgTransaction: { $round: ["$avgTransaction", 2] },
      customerSinceDays: { $floor: "$customerSinceDays" }
    }
  }
]).toArray();
printjson(result);
