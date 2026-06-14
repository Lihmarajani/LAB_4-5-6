// Customer lifetime value analysis
db.transactions.aggregate([
  // Stage 1: Filter by date range
  { $match: { date: { $gte: new Date("2024-01-01") } } },
  
  // Stage 2: Lookup customer details
  {
    $lookup: {
      from: "customers",
      localField: "customer_id",
      foreignField: "_id",
      as: "customer"
    }
  },
  
  // Stage 3: Unwind customer array
  { $unwind: "$customer" },
  
  // Stage 4: Group by customer
  {
    $group: {
      _id: "$customer._id",
      customerName: { $first: "$customer.name" },
      totalSpent: { $sum: "$amount" },
      transactionCount: { $sum: 1 },
      firstPurchase: { $min: "$date" },
      lastPurchase: { $max: "$date" }
    }
  },
  
  // Stage 5: Calculate additional metrics
  {
    $addFields: {
      avgTransaction: { $divide: ["$totalSpent", "$transactionCount"] },
      customerSinceDays: {
        $divide: [
          { $subtract: [new Date(), "$firstPurchase"] },
          1000 * 60 * 60 * 24
        ]
      }
    }
  },
  
  // Stage 6: Sort by total spent
  { $sort: { totalSpent: -1 } },
  
  // Stage 7: Output formatting
  {
    $project: {
      customerName: 1,
      totalSpent: { $round: ["$totalSpent", 2] },
      transactionCount: 1,
      avgTransaction: { $round: ["$avgTransaction", 2] },
      customerSinceDays: { $floor: "$customerSinceDays" }
    }
  }
])
