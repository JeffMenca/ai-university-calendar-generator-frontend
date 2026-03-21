# CUNOC AI 1 — Genetic Algorithm Scheduler (Frontend)

Web interface for the CUNOC class schedule generator. Uses a genetic algorithm on the backend to automatically assign courses, professors, and rooms across available time slots while minimizing conflicts.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4** — Neo-Brutalist design system
- **Socket.io-client** — real-time GA progress updates
- **Recharts** — fitness evolution chart
- **Axios** — REST API communication

## Requirements

- Node.js 20+
- Backend running at `http://localhost:3000`

## Setup

```bash
npm install
```

Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

## Run

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Modules

| Route        | Description                                                          |
| ------------ | -------------------------------------------------------------------- |
| `/dashboard` | GA configuration and live execution monitor                          |
| `/data`      | Entity management (careers, courses, professors, rooms) + CSV import |
| `/schedule`  | Generated schedule matrix with drag & drop override                  |
| `/reports`   | Export PDF/CSV and view execution stats                              |
| `/about`     | Project and team info                                                |
