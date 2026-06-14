# Start shard servers and config server in new background windows
Start-Process mongod -ArgumentList "--port 27020 --dbpath .\data\shard1 --shardsvr" -WindowStyle Minimized
Start-Process mongod -ArgumentList "--port 27021 --dbpath .\data\shard2 --shardsvr" -WindowStyle Minimized
Start-Process mongod -ArgumentList "--port 27022 --dbpath .\data\config --configsvr --replSet configReplSet" -WindowStyle Minimized

Write-Host "Waiting 5 seconds for config server to spin up..."
Start-Sleep -Seconds 5

# Initialize the config replica set
mongosh --port 27022 --eval 'rs.initiate({_id: "configReplSet", configsvr: true, members: [{ _id: 0, host: "localhost:27022" }]})'

# Start Mongos router
Start-Process mongos -ArgumentList "--port 27023 --configdb configReplSet/localhost:27022" -WindowStyle Minimized

Write-Host "Sharding nodes started. Run 'mongosh --port 27023' to connect." -ForegroundColor Green