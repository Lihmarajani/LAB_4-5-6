db = db.getSiblingDB('sales');
const result = db.transactions.aggregate([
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
]).toArray();
printjson(result);
