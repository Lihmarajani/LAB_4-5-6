// Multi-faceted analysis
db.transactions.aggregate([
  {
    $facet: {
      // Facet 1: Sales by category
      "byCategory": [
        { $group: { _id: "$category", total: { $sum: "$amount" } } },
        { $sort: { total: -1 } }
      ],
      
      // Facet 2: Sales by month
      "byMonth": [
        {
          $group: {
            _id: { $month: "$date" },
            total: { $sum: "$amount" },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ],
      
      // Facet 3: Top customers
      "topCustomers": [
        { $group: { _id: "$customer_id", total: { $sum: "$amount" } } },
        { $sort: { total: -1 } },
        { $limit: 10 }
      ],
      
      // Facet 4: Summary statistics
      "summary": [
        {
          $group: {
            _id: null,
            totalSales: { $sum: "$amount" },
            avgSale: { $avg: "$amount" },
            minSale: { $min: "$amount" },
            maxSale: { $max: "$amount" },
            transactionCount: { $sum: 1 }
          }
        }
      ]
    }
  }
])
