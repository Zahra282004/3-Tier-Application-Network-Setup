# 3-Tier Application Network Setup

A lightweight 3-tier application setup demonstrating container communication and data isolation using a custom **Docker Bridge Network**. 

## Architecture Overview

* **Frontend:** Static web server serving UI (Port 3000)
* **Backend:** Node.js Express API handling business logic (Port 5000)
* **Database:** PostgreSQL 15 storing data (Isolated on internal network)
* **Network:** Custom Bridge Network (`three-tier`) enabling automatic DNS resolution between containers.

### Step 1: Create Custom Docker Network
Create a bridge network for internal container-to-container communication:
```
docker network create three-tier -d bridge
```
### Step 2: Run Database Container
Start the PostgreSQL container. It is attached to three-tier and mounts init.sql for automatic database initialization:

```
docker run -d \
  --name db-cont \
  --network three-tier \
  -e POSTGRES_DB=testdb \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=secret123 \
  -v $(pwd)/db/init.sql:/docker-entrypoint-initdb.d/init.sql \
  postgres:15-alpine
```
### Step 3: Build & Run Backend Service
Navigate to the /backend directory, build the image, and run the container:

```
cd backend
docker build -t app-backend .

docker run -d \
  --name backend-cont \
  --network three-tier \
  -e DB_USER=postgres \
  -e DB_HOST=db-cont \
  -e DB_NAME=testdb \
  -e DB_PASSWORD=secret123 \
  -p 5000:5000 \
  app-backend
```

### Step 4: Build & Run Frontend Service
Navigate to the /frontend directory, build the image, and run the container:

```
cd ../frontend
docker build -t app-frontend .

docker run -d \
  --name frontend-container \
  --network three-tier \
  -p 3000:3000 \
  app-frontend
```
### Accessing the Application
* Frontend UI: Open http:// <LOCAL_HOST> :3000 in your browser.
* Backend API: Access endpoints directly at http:// <LOCAL_HOST> :5000/api/items.
* Database port (5432) is not exposed to the host/internet; it remains accessible only inside three-tier network via db-cont.

### Alternative:Use Docker-compose 
* to start containers: ``` docker-compose up -d ```
* to stop & remove containers: ``` docker-compose down -d ```
