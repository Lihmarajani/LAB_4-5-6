# Start replica set members in new background windows
Start-Process mongod -ArgumentList "--port 27017 --dbpath .\data\rs1 --replSet rs0" -WindowStyle Minimized
Start-Process mongod -ArgumentList "--port 27018 --dbpath .\data\rs2 --replSet rs0" -WindowStyle Minimized
Start-Process mongod -ArgumentList "--port 27019 --dbpath .\data\rs3 --replSet rs0" -WindowStyle Minimized

Write-Host "Replication nodes started in the background. Run 'mongosh --port 27017' to connect." -ForegroundColor Green