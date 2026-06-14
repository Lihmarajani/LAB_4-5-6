db = db.getSiblingDB('sales');
const result = db.transactions.aggregate([
  {
    $facet: {
      "byCategory": [
        { $group: { _id: "$category", total: { $sum: "$amount" } } },
        { $sort: { total: -1 } }
      ],
      "byMonth": [
        { $group: { _id: { $month: "$date" }, total: { $sum: "$amount" }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ],
      "topCustomers": [
        { $group: { _id: "$customer_id", total: { $sum: "$amount" } } },
        { $sort: { total: -1 } },
        { $limit: 10 }
      ],
      "summary": [
        { $group: { _id: null, totalSales: { $sum: "$amount" }, avgSale: { $avg: "$amount" }, minSale: { $min: "$amount" }, maxSale: { $max: "$amount" }, transactionCount: { $sum: 1 } } }
      ]
    }
  }
]).toArray();
printjson(result);
