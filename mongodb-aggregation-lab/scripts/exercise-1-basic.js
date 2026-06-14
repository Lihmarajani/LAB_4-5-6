// 1. Total sales per category
db.transactions.aggregate([
  { $group: { _id: "$category", totalSales: { $sum: "$amount" } } },
  { $sort: { totalSales: -1 } }
])

// 2. Average transaction amount per month
db.transactions.aggregate([
  {
    $group: {
      _id: { 
        year: { $year: "$date" },
        month: { $month: "$date" }
      },
      avgAmount: { $avg: "$amount" },
      count: { $sum: 1 }
    }
  },
  { $sort: { "_id.year": 1, "_id.month": 1 } }
])
