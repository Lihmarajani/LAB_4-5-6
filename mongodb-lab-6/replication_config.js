// Deliverable 1: Replication configuration

// Instructions: Connect to the primary using: mongosh --port 27017

// Initiate replica set
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "localhost:27017" },
    { _id: 1, host: "localhost:27018" },
    { _id: 2, host: "localhost:27019", arbiterOnly: true }
  ]
});

// Check status
printjson(rs.status());

// Test failover (Run this manually after checking status)
// rs.stepDown();  // Step down primary
// rs.status();    // Check new primary
