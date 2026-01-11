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
  - Exposes endpoints: `GET`, `POST`, `PUT`, `DELETE` at `/api/todos`.
  - Internal only (not exposed globally in specific ports).
- **`frontend/`**: A static HTML/CSS/JS website.
  - Served by **Nginx**.
  - Configure to proxy `/api` calls to the backend (no CORS issues!).
- **`ai-service/`**: Python Flask app for Gemini AI.
- **`docker-compose.yml`**: Runs Frontend, Backend, Database, AI, and Ngrok.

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

We use an **Nginx** base image to serve the site and proxy API requests.

1. `FROM nginx:alpine` - Lightweight Web Server.
2. `COPY index.html ...` - Puts our HTML file where Nginx expects it.
3. `COPY nginx.conf ...` - Custom config for reverse proxying.
4. `EXPOSE 80` - The standard web port.

---

## 🚀 Step 2: Orchestration with Docker Compose

Open `docker-compose.yml`. This file tells Docker how to run everything at once.

We have added a **Database**, an **AI Service**, and **Ngrok**.

- **Services**:
  - `mongo`: Local MongoDB container (persistent data in `./mongo-data`).
  - `ai-service`: The Python AI generator (Gemini).
  - `backend`: The API. Accessible *only* within the docker network.
  - `frontend`: Nginx server. Maps port `80:80`.
  - `ngrok`: Secure tunnel to expose your localhost to the internet.
- **Networks**: All services join `app-network`.

---

## ▶️ Step 3: Configuration & Run

1. **Environment Variables**:
    Create a `.env` file in the root:

    ```env
    MONGO_URL=mongodb://mongo:27017/todos
    GEMINI_API_KEY=your_gemini_key
    NGROK_AUTHTOKEN=your_ngrok_token
    ```

2. **Run the App**:

    ```bash
    docker-compose up --build
    ```

**What is happening?**

- **Nginx (Frontend)** starts on Port 80. It serves the HTML and forwards `/api` calls to the Backend.
- **Backend** talks to the local **Mongo** container.
- **Ngrok** creates a public URL for your app.
- **AI Service** handles complex planning prompts (e.g. "3-Day Meal Plan").

### 🌐 Access the App

- **Local**: Open [http://localhost](http://localhost)
- **Public**: Check terminal logs or [http://localhost:4040](http://localhost:4040) for the Ngrok URL.

Try adding a task, asking the AI "Plan a weekend in Tokyo", or deleting a completed item!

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
