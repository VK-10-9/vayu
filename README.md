# Vayu Kiosk

Vayu is a low-infrastructure, zero-friction community feedback board designed to track shared resource waste in informal settlements. 

It strips away complex modern apps in favor of blunt, immediate visual feedback. It runs entirely on a completely standalone Next.js architecture using a persistent local SQLite database — requiring absolutely **zero external dependencies, zero API keys, and zero external cloud databases**.

## Hackathon Pitch & Philosophy
* **The Problem**: Informal settlements share resources (water taps, electric lines) but lack the sensors to measure waste. 
* **The Solution**: An offline-first, shared community board mounted on a cheap tablet. It replaces data-entry with simple iconography, converting raw data into social nudges.
* **Why this tech stack**: It uses `better-sqlite3` mounted to a Docker volume. This guarantees it can be deployed on a $5 Raspberry Pi in a community center that has intermittent internet, without relying on Supabase or AWS.

## How to Deploy (Hackathon Ready)

This repo is completely containerized and ready to be thrown onto Render, Railway, Fly.io, or an AWS EC2 instance. 

### Prerequisites
- Docker & Docker Compose

### 1-Click Run
In the root directory, simply run:
```bash
docker-compose up --build -d
```
The app will be instantly live at `http://localhost:3000`.

### Data Persistence
The `docker-compose.yml` mounts a persistent volume to `/app/data` inside the container. This means your SQLite database (`vayu.db`) will survive container restarts and deployments!

## Local Development
If you just want to run it via Node.js locally:
```bash
npm install
npm run dev
```
