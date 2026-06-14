db = db.getSiblingDB('sales');
const result = db.transactions.aggregate([
  { $group: { _id: "$category", totalSales: { $sum: "$amount" } } },
  { $sort: { totalSales: -1 } }
]).toArray();
printjson(result);
