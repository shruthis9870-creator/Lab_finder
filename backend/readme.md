# LabSlot Backend

Express + Supabase backend for **Lab Availability Finder (LabSlot)**.

## Setup

1. **Create the Supabase tables (no sample data included)**
   - Open your Supabase project (`https://ysbtmfimudvajpcjfqya.supabase.co`) → **SQL Editor**.
   - Paste and run [`sql/schema.sql`](./sql/schema.sql).

2. **Environment variables**
   - `backend/.env` is pre-configured with your Supabase URL and publishable key (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`).
   - If you want server-side `POST` / `PATCH` / `DELETE` endpoints to bypass Row Level Security (RLS), add `SUPABASE_SERVICE_ROLE_KEY` to `backend/.env`.

3. **Install & run**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   The API starts on `http://localhost:5000` by default.

4. **Run tests**
   ```bash
   npm test
   ```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks server & Supabase table connectivity |
| `GET` | `/api/labs` | Lists active laboratories (`?search=&block=&activeOnly=`) |
| `GET` | `/api/labs/availability` | Checks lab availability for `?weekday=Monday&startTime=09:00&endTime=10:00` (`&search=&block=&status=Available\|Occupied\|All`) |
| `GET` | `/api/labs/:id` | Gets a single laboratory by ID |
| `POST` | `/api/labs` | Creates a laboratory |
| `PATCH` | `/api/labs/:id` | Updates a laboratory |
| `DELETE` | `/api/labs/:id` | Deletes a laboratory |
| `GET` | `/api/schedules` | Lists schedules (`?weekday=Monday&labId=LAB01`) |
| `POST` | `/api/schedules` | Adds a schedule slot (rejects overlapping conflicts with HTTP 409) |
| `DELETE` | `/api/schedules/:id` | Deletes a schedule slot |
