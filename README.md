# SageStatus

ERP Integration Status dashboard with a React frontend and a Node/Express backend connected to SQL Server.

## Prerequisites
- Node.js 18+
- SQL Server accessible on your LAN

## Project Structure
- `src/` Frontend (Vite + React)
- `Backend/` Backend API (Express + mssql)

## Backend Setup
1. Update environment variables in `Backend/.env`.
2. Install dependencies:
```cmd
cd Backend
npm install
```
3. Start the backend:
```cmd
npm run start
```
You should see:
```
Backend listening on http://localhost:5000
```

## Frontend Setup
1. Install dependencies:
```cmd
npm install
```
2. Start the frontend:
```cmd
npm run dev
```

## API Endpoints
- `GET /api/dashboard` Combined stats, breakdowns, and daily summary rows.
- `GET /api/records` Daily summary rows (today only, `OrderType <> 1`).
- `GET /api/stats` Aggregated stats derived from the summary rows.
- `GET /api/breakdowns` Show breakdowns derived from the summary rows.
- `GET /api/integration-errors` Latest integration error log entries.

## Notes
- The backend query filters to **today’s** records using `EntryDate`.
- `nPosted IN (-99, -41)` is treated as an error.
- `nPosted <> 1` is treated as “Not in ERP”.

## Environment Variables
Example `Backend/.env`:
```
DB_SERVER=192.168.1.2\\workstation
DB_DATABASE=SRPOS
DB_USER=sa
DB_PASSWORD=your_password
DB_PORT=1433
PORT=5000
```
