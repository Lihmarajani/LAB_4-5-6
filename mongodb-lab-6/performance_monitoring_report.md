# Lab 6: MongoDB Performance & Optimization - Monitoring Report

## 1. Current Operations
To view current operations in the database, the following command is used:
```javascript
db.currentOp()
```
This command provides information about in-progress operations for the database instance. It helps identify long-running queries, database locks, and overall server load at a given moment.

## 2. Database Statistics
To gather statistics about the database and specific collections:
```javascript
db.stats()
db.orders.stats()
```
These commands return structural and storage statistics:
- `db.stats()` shows the number of collections, views, document counts, and storage size across the database.
- `db.orders.stats()` shows details for the specific collection, including average object size, index size, and total storage allocation.

## 3. Explain Query Plan
To analyze query execution plans:
```javascript
db.orders.find({ customer_id: "CUST500" }).explain("executionStats")
```
Using the `explain` method with `executionStats` provides details on how the query was executed, including:
- Whether an index was used (`IXSCAN`) or a collection scan was performed (`COLLSCAN`).
- The number of documents examined versus returned.
- Total time taken to execute the query in milliseconds. This is critical for query optimization.

## 4. Index Usage Statistics
To check how effectively indexes are being utilized:
```javascript
db.orders.aggregate([{ $indexStats: {} }])
```
This aggregation pipeline stage returns statistics regarding the usage of each index on the collection. It shows how many times an index was accessed since the server started, which is crucial for identifying unused indexes that could be removed to save storage and improve write performance.

## 5. Slow Query Profiling
To monitor and log queries that exceed a certain execution time threshold:
```javascript
db.setProfilingLevel(1, 100)  // Log queries slower than 100ms
db.system.profile.find().sort({ ts: -1 }).limit(5)
```
Setting the profiling level to `1` with a threshold of `100ms` enables MongoDB to log any operations slower than that threshold into the `system.profile` collection. Querying this collection helps developers and DBAs identify performance bottlenecks and optimize database queries accordingly.
