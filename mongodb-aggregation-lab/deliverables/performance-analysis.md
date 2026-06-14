# Aggregation Pipeline Performance Analysis

This document analyzes the performance efficiency of the three aggregation pipelines used in this lab, outlining best practices and potential optimizations.

## Exercise 1: Basic Aggregations
**Analysis:**
- The `$group` stage requires a collection scan to aggregate the data.
- The `$sort` stage happens in memory after the grouping.
**Optimization:**
- To improve sorting and grouping speed, we should add an index on the `category` field (`db.transactions.createIndex({ category: 1 })`) and the `date` field. While grouping cannot always use an index if the data size is large, an index helps speed up initial data retrieval.

## Exercise 2: Complex Pipeline
**Analysis:**
- **Best Practice Observed:** This pipeline excellently places the `$match` stage at the very beginning. By filtering for dates `>= 2024-01-01` first, it drastically reduces the number of documents passed to the expensive `$lookup` and `$unwind` stages.
- The `$lookup` stage performs a left outer join with the `customers` collection. 
**Optimization:**
- The `date` field in `transactions` MUST be indexed (`db.transactions.createIndex({ date: 1 })`) so the initial `$match` stage is highly optimized.
- For the `$lookup` to perform efficiently, the `foreignField` in the target collection must be indexed. In this case, `_id` in the `customers` collection is the foreign field, which is automatically indexed by MongoDB (this is a great structural design choice).

## Exercise 3: Facets & Buckets
**Analysis:**
- **Best Practice Observed:** The `$facet` stage allows us to process multiple sub-pipelines (category, month, top customers, summary) simultaneously within a single aggregation query. This means MongoDB only reads the input documents into the pipeline once, rather than requiring four separate database queries.
**Optimization:**
- Because `$facet` produces output for multiple distinct pipelines, it can consume a large amount of RAM. MongoDB limits pipeline memory to 100MB by default. If this dataset scales to millions of records, the `$facet` stage might exceed memory limits.
- A `$match` stage could be added before the `$facet` stage to restrict the working set to relevant data (e.g., only the current year), which would limit memory consumption and speed up processing.
