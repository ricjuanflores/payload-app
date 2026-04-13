# test-app-payloadcms

## Description

Full-stack app using **Payload CMS 3** and **Next.js** with **MongoDB**. It includes admin/user roles, per-module permissions (collections, sales, inventory), a Payload admin UI, and a custom frontend (login, dashboard, module pages, inventory CRUD).

## Requirements

- [Docker](https://www.docker.com/) and Docker Compose
- [pnpm](https://pnpm.io/) (only if you run the app on your machine without the `payload` service)

## Quick local setup (Docker)

1. **Clone** the repo and go to the project folder.

2. **Environment file**

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   - Set `DATABASE_URL` to use the MongoDB service hostname **`mongo`** when the app runs inside Compose, for example:  
     `mongodb://mongo:27017/apppayload-db`
   - Set `PAYLOAD_SECRET` to a long random string.

3. **Start everything** (MongoDB + dev server in containers):

   ```bash
   docker compose up
   ```

   Add `-d` to run in the background.

4. Open **http://localhost:3000** — Payload admin is at **/admin**.

MongoDB data is stored in a Docker volume. To reset the database, remove the volume (e.g. `docker compose down -v`) and start again.

## License

MIT
