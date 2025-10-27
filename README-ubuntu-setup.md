# Ubuntu quick start (MongoDB + Fastify)

This project already uses **Fastify** + **Mongoose (MongoDB)** in `backend/` and a **Vue 3 (Vite)** app in `frontend/online-reservations/`.

There are two easy ways to run it on Ubuntu:

---

## Option A) Docker (recommended)

1. **Unzip the project** and place these files at the repository root (same folder that contains `backend/`):  
   - `docker-compose.yml`  
   - `backend.Dockerfile`  
   - `backend.env` (copy from `backend.env.example` and fill values)

2. **Create env file**  
   Edit `backend.env` (you can start from `backend.env.example` in this folder). At minimum set:
   ```env
   JWT_SECRET=supersecret_for_dev
   FRONTEND_URL=http://localhost:5173
   MONGO_URI=mongodb://mongo:27017/reservations
   FULLNAME=Admin Dev
   EMAIL=admin@example.com
   PASSWORD=admin1234
   ```

3. **Start MongoDB + Backend**
   ```bash
   docker compose up -d --build
   ```
   Backend will be at **http://localhost:3000**.

4. **Run the Vue app (separate terminal)**
   ```bash
   cd frontend/online-reservations
   npm install
   npm run dev
   ```
   Frontend will be at **http://localhost:5173** (CORS is already allowed).

---

## Option B) Local (without Docker)

1. **Install Node 20** (using nvm is fine) and **MongoDB** (local service).
2. **Create a `.env` file in `backend/`** (same variables as in `backend.env.example`, but use your local MongoDB URI, e.g. `mongodb://127.0.0.1:27017/reservations`).
3. **Install deps and run backend**
   ```bash
   cd backend
   npm install
   # Development (auto-restart)
   npx nodemon server.js
   # or Production-like
   node server.js
   ```
4. **Run the Vue app**
   ```bash
   cd frontend/online-reservations
   npm install
   npm run dev
   ```

---

## Useful API calls

### 1) Login as admin (token)
```bash
curl -s -X POST http://localhost:3000/auth/admin/login   -H 'Content-Type: application/json'   -d '{"email":"admin@example.com","password":"admin1234"}'
```
Save the `token` from the response.

### 2) Create an event (admin)
```bash
TOKEN=... # paste the token
curl -s -X POST http://localhost:3000/event   -H "Authorization: Bearer $TOKEN"   -H "Content-Type: application/json"   -d '{
    "title": "Cena de prueba",
    "description": "Menú degustación",
    "price": 399,
    "currency": "MXN",
    "timeSlots": [
      {"time": "2025-11-01T19:00:00.000Z", "capacity": 10},
      {"time": "2025-11-02T19:00:00.000Z", "capacity": 10}
    ]
  }'
```

### 3) List events (público)
```bash
curl -s http://localhost:3000/events
```

### 4) Crear reservación (público)
```bash
# Replace EVENT_ID and TIMESLOT_ID from the event you created
curl -s -X POST http://localhost:3000/reservation   -H "Content-Type: application/json"   -d '{
    "eventId": "EVENT_ID",
    "timeslotId": "TIMESLOT_ID",
    "fullname": "Juan Pérez",
    "email": "juan@example.com",
    "quantity": 2
  }'
```

> Endpoints for updating/deleting eventos y validación/canje de reservaciones existen bajo `/event/:id`, `/reservation/check` y `/reservation/redeem` (algunas requieren token de admin).

---

## Notes

- **Mailgun / S3 / Openpay** are optional. If you don't set their environment variables, comment out those plugin registrations or make them conditional.
- CORS already allows `http://localhost:5173`.
- If you prefer **watch mode** for the backend, use `npx nodemon server.js` while you edit files locally. 
