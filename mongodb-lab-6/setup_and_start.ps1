# setup_and_start.ps1

# 1. Cleanup old processes if any from our previous run
Stop-Process -Name mongod -Force -ErrorAction SilentlyContinue
Stop-Process -Name mongos -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "Checking for default MongoDB service on port 27017..."
$portInUse = Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue
if ($portInUse) {
    Write-Host "WARNING: Port 27017 is already in use, likely by your default MongoDB Windows Service." -ForegroundColor Yellow
    Write-Host "Attempting to stop the MongoDB service (might require running PowerShell as Administrator)..." -ForegroundColor Yellow
    Stop-Service -Name 'MongoDB' -ErrorAction SilentlyContinue
    
    # If it's still running, we'll try to kill mongod processes
    $stillInUse = Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue
    if ($stillInUse) {
        Write-Host "Could not stop the service. Please open PowerShell as Administrator and run: Stop-Service MongoDB" -ForegroundColor Red
        Write-Host "Or, manually stop the 'MongoDB' service in Windows Services." -ForegroundColor Red
        exit
    }
}

# 2. Create directories
$directories = @(".\data\rs1", ".\data\rs2", ".\data\rs3", ".\data\shard1", ".\data\shard2", ".\data\config")
foreach ($dir in $directories) {
    if (-not (Test-Path -Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
}

# 3. Start Replica Set members (Part A)
Write-Host "Starting Replica Set members (Part A)..."
Start-Process mongod -ArgumentList "--port 27017 --dbpath .\data\rs1 --replSet rs0"
Start-Process mongod -ArgumentList "--port 27018 --dbpath .\data\rs2 --replSet rs0"
Start-Process mongod -ArgumentList "--port 27019 --dbpath .\data\rs3 --replSet rs0"

# 4. Start Shard and Config Servers (Part B)
Write-Host "Starting Shard and Config Servers (Part B)..."
# MODERN MONGODB REQUIREMENT: Shard servers MUST also be replica sets
Start-Process mongod -ArgumentList "--port 27020 --dbpath .\data\shard1 --shardsvr --replSet shard1Repl"
Start-Process mongod -ArgumentList "--port 27021 --dbpath .\data\shard2 --shardsvr --replSet shard2Repl"

# MODERN MONGODB REQUIREMENT: Config servers MUST be a replica set
Start-Process mongod -ArgumentList "--port 27022 --dbpath .\data\config --configsvr --replSet configReplSet"

Write-Host "Waiting 5 seconds for instances to spin up..."
Start-Sleep -Seconds 5

# Initialize Shard 1 Replica Set
Write-Host "Initializing Shard 1..."
mongosh --port 27020 --eval "rs.initiate({_id: 'shard1Repl', members: [{ _id: 0, host: 'localhost:27020' }]})" | Out-Null

# Initialize Shard 2 Replica Set
Write-Host "Initializing Shard 2..."
mongosh --port 27021 --eval "rs.initiate({_id: 'shard2Repl', members: [{ _id: 0, host: 'localhost:27021' }]})" | Out-Null

# Initialize Config Server Replica Set
Write-Host "Initializing Config Server Replica Set..."
mongosh --port 27022 --eval "rs.initiate({_id: 'configReplSet', configsvr: true, members: [{ _id: 0, host: 'localhost:27022' }]})" | Out-Null

Write-Host "Waiting 5 seconds for config and shard servers to elect a primary..."
Start-Sleep -Seconds 5

# 5. Start Mongos Router
Write-Host "Starting Mongos Router..."
# Modern format: <replSetName>/host:port
Start-Process mongos -ArgumentList "--port 27023 --configdb configReplSet/localhost:27022"

Write-Host "All instances started successfully." -ForegroundColor Green
