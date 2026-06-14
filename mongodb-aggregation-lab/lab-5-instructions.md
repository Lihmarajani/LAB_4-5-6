# Lab 5: Aggregation Framework

## Objectives:
- Master aggregation pipeline stages
- Implement complex data transformations
- Optimize aggregation performance

## Activities:
**Dataset:** sales.json (available in datasets folder)

### Part A: Import Sales Data (15 minutes)
```bash
mongoimport --db sales --collection transactions --file datasets/sales.json
```

### Part B: Aggregation Exercises (2 hours)

#### Exercise 1: Basic Aggregation
```javascript
use sales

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
```

#### Exercise 2: Complex Pipeline
```javascript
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
```

#### Exercise 3: Facets & Buckets
```javascript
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
```

## Deliverables:
1. Complete aggregation pipelines
2. Performance analysis
3. Business insights report
