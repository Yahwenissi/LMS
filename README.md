# Library Management System (LMS)

A full-stack library management application built with **React 19**, **Express 5**, **Prisma**, and **SQLite**. Manage books, members, loans, fines, and reservations through a modern dashboard with role-based access control.

---

## Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Live statistics — total books, members, active loans, overdue count, fines collected with animated counters |
| **Book Catalog** | Full CRUD with search by title, author, or ISBN. Real-time availability status |
| **Member Management** | CRUD with search. Delete protection for members with active loans |
| **Loan Management** | Issue books (auto 14-day due date), return with automatic fine calculation ($0.50/day overdue). Searchable member/book dropdowns |
| **Fine Management** | View all fines, mark as paid. Pulsing notification badge on sidebar for unpaid fines |
| **Reservations** | Create and fulfill pending reservations |
| **Reports** | Summary statistics + full loan history table + PDF export with date-range filtering |
| **My Account** | Member self-service — profile, active loans, outstanding fines, pending reservations |
| **Authentication** | JWT-based login with 3 roles: `admin`, `librarian`, `member`. Route guards on frontend and backend |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Lucide React |
| **Backend** | Node.js, Express 5 |
| **Database** | SQLite via Prisma 5 ORM |
| **Auth** | JSON Web Tokens + bcryptjs |
| **PDF** | jsPDF (client-side report generation) |
| **Animations** | Custom CSS keyframes (fade-in, slide-up, pulse-glow, gradient-shift) |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/library-management-system.git
cd library-management-system

# Install dependencies
cd backend && npm install
cd ../frontend && npm install
cd ..

# Seed the database with demo data
npm run seed

# Start both frontend and backend
npm run dev
```

The app will be available at **http://localhost:5173** (frontend) with the API proxied to **http://localhost:5000** (backend).

---

## Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Librarian | `librarian` | `librarian123` |
| Member | `alice` | `member123` |

---

## Project Structure

```
lms/
├── backend/
│   ├── prisma/          # Schema, migrations, seed
│   └── src/
│       ├── middleware/   # JWT auth middleware
│       ├── routes/       # API route handlers
│       └── index.js      # Express app entry
├── frontend/
│   ├── public/           # Static assets (logo, video, favicon)
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── context/      # Auth + Toast providers
│       └── pages/        # Page components
└── package.json          # Root orchestrator
```

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | — | Register user |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/books` | — | List books (with `?q=` search) |
| POST | `/api/books` | staff | Create book |
| PUT | `/api/books/:id` | staff | Update book |
| DELETE | `/api/books/:id` | admin | Delete book |
| GET | `/api/members` | staff | List members (with `?q=` search) |
| POST | `/api/members` | staff | Create member |
| PUT | `/api/members/:id` | staff | Update member |
| DELETE | `/api/members/:id` | admin | Delete member |
| GET | `/api/loans` | staff | List loans |
| POST | `/api/loans/issue` | staff | Issue book |
| POST | `/api/loans/return` | staff | Return book |
| GET | `/api/fines` | staff | List fines |
| GET | `/api/fines/unpaid-count` | staff | Unpaid fines count |
| PUT | `/api/fines/:id/pay` | staff | Mark fine paid |
| POST | `/api/reservations` | auth | Create reservation |
| GET | `/api/reservations` | staff | List all reservations |
| GET | `/api/reservations/:memberId` | auth | Member's reservations |
| PUT | `/api/reservations/:id/fulfill` | auth | Fulfill reservation |
| GET | `/api/reports/summary` | staff | Dashboard summary |
| GET | `/api/reports/loans` | staff | Loan report (with `?start=` & `?end=` filter) |

---

## Available Scripts

```bash
npm run dev       # Start frontend + backend concurrently
npm run seed      # Seed/reset database
npm run build     # Build frontend for production
npm run lint      # Lint frontend
```

---

## License

MIT
