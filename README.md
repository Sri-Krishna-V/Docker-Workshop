# Docker Workshop: Full-Stack Todo App

Welcome to the Docker Workshop! 🐳

In this workshop, you will learn how to containerize a full-stack application using Docker. We will take a simple Todo List application consisting of a Node.js backend and a static HTML frontend, and turn them into portable Docker containers.

## 🎯 Workshop Goals

By the end of this workshop, you will understand:

1. How to write **Dockerfiles** for different types of applications (Node.js & Nginx).
2. How to orchestrate multiple containers using **Docker Compose**.
3. How networking works between containers.
4. How to tag and **push images to Docker Hub**.

---

## 📂 Project Structure

Before we build, let's understand what we have:

- **`backend/`**: A Node.js Express API.
    - Connects to a MongoDB database.
    - Exposes endpoints: `GET /api/todos` and `POST /api/todos`.
    - Runs on port `5000` internally.
- **`frontend/`**: A static HTML/CSS/JS website.
    - Fetches data from the backend.
    - Will be served by an Nginx web server.
- **`docker-compose.yml`**: The recipe that runs all services together (Frontend, Backend, Database).

---

## 🛠️ Step 1: Writing the Dockerfiles

We have created two Dockerfiles. Let's look at what they do.

### Backend (`backend/Dockerfile`)

We use a **Node.js** base image. The key steps are:

1. `FROM node:18-alpine` - Lightweight Linux with Node pre-installed.
2. `WORKDIR /app` - Sets the folder inside the container.
3. `COPY package*.json ./` & `RUN npm install` - Install dependencies first (better caching).
4. `COPY . .` - Move source code in.
5. `CMD ["npm", "start"]` - Start the server.

### Frontend (`frontend/Dockerfile`)

We use an **Nginx** base image because we are serving static files.

1. `FROM nginx:alpine` - Lightweight Web Server.
2. `COPY index.html ...` - Puts our HTML file where Nginx expects it.
3. `EXPOSE 80` - The standard web port.

---

## 🚀 Step 2: Orchestration with Docker Compose

Open `docker-compose.yml`. This file tells Docker how to run everything at once.

We have added a **Database** and an **AI Service**.

- **Services**:
    - `mongo`: The official MongoDB image.
    - `ai-service`: The Python AI generator. It needs an API Key.
        ```yaml
        environment:
          - GEMINI_API_KEY=${GEMINI_API_KEY}
        ```
    - `backend`: The API. notice internal DNS names:
      - Connects to `mongo:27017`
      - Connects to `ai-service:5001`
    - `frontend`: The web server.
- **Networks**: All services join `app-network` so they can talk to each other.

---

## ▶️ Step 3: Run the Application

You need a Gemini API Key from Google AI Studio.

1.  Set the API Key in your terminal:

    **Windows (PowerShell):**
    ```powershell
    $env:GEMINI_API_KEY="your_actual_api_key_here"
    ```
    
    **Mac/Linux:**
    ```bash
    export GEMINI_API_KEY="your_actual_api_key_here"
    ```

2.  Run the compose command:
    ```bash
    docker-compose up --build
    ```

**What is happening?**
- A Python container starts and listens for AI requests.
- When you click "AI Magic" on the frontend, the Backend sends the goal to the Python service.
- The Python service calls Google Gemini and returns a JSON list of tasks.
- The Backend saves them to MongoDB and returns them to the UI.

### 🌐 Access the App

- **Frontend**: Open [http://localhost:8080](http://localhost:8080)
- **Backend API**: Open [http://localhost:5000/api/todos](http://localhost:5000/api/todos)

Try adding a few tasks in the UI!

---

## 🚢 Step 4: Share your Work (Docker Hub)

To share your application with the world, you push the images to a registry like Docker Hub.

1. **Login** to Docker Hub in your terminal:

    ```bash
    docker login
    ```

2. **Tag the Images**:
    Docker needs to know *where* to push the image. We rename (tag) them with your username.
    *(Replace `yourusername` with your actual Docker Hub username)*.

    ```bash
    # View current images
    docker images

    # Tag Backend
    docker tag docker-workshop-backend yourusername/workshop-backend:v1

    # Tag Frontend
    docker tag docker-workshop-frontend yourusername/workshop-frontend:v1
    ```

3. **Push**:

    ```bash
    docker push yourusername/workshop-backend:v1
    docker push yourusername/workshop-frontend:v1
    ```

Now anyone in the world can run your app by simply running `docker run -p 8080:80 yourusername/workshop-frontend:v1`!

---

## 📜 Cheatsheet: Useful Commands

| Command | Description |
| :--- | :--- |
| `docker-compose up` | Start services in foreground |
| `docker-compose up -d` | Start services in background (detached) |
| `docker-compose down` | Stop and remove containers and networks |
| `docker-compose logs -f` | Watch logs for all services |
| `docker ps` | List running containers |
| `docker exec -it <id> sh` | Shell into a running container (Alpine uses sh, not bash) |
