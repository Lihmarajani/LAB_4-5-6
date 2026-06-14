// Deliverable 2: Sharding implementation

// Instructions: Connect to mongos using: mongosh --port 27023

// Add shards
sh.addShard("shard1Repl/localhost:27020");
sh.addShard("shard2Repl/localhost:27021");

// Enable sharding on database
sh.enableSharding("sharded_db");

// Create shard key
sh.shardCollection("sharded_db.orders", { customer_id: 1 });

// Test data distribution
db = db.getSiblingDB("sharded_db");

// Insert test data
var bulkOp = db.orders.initializeUnorderedBulkOp();
for (let i = 0; i < 10000; i++) {
  bulkOp.insert({
    customer_id: `CUST${Math.floor(Math.random() * 1000)}`,
    order_date: new Date(),
    amount: Math.random() * 1000,
    items: Array.from({length: 5}, () => `item${Math.floor(Math.random() * 100)}`)
  });
}
bulkOp.execute();

// Check distribution
printjson(db.orders.getShardDistribution());
