# Portfolio Studio

A full-stack developer portfolio and content management workspace built with **React 19 + Vite** (frontend) and **Express 5 + MongoDB/Mongoose** (backend).

## Features

- **Public Portfolio:** Home showcase, About page, filterable Projects & case study details (views, likes, comments), Blog & articles (engagement + comments), and Contact inquiry form.
- **Protected Admin Workspace (`/admin`):** Session-authenticated dashboard for managing Projects, Blog posts & categories, Comments, Profile details/avatar, and the Contact Inbox.
- **Security:** HTTP-only JWT session cookies, `helmet` security headers, rate-limited sign-in, server-side user verification on every protected route, and client-side `ProtectedRoute` guarding all `/admin/*` pages.

## Project Structure

```text
Portfolio/
├── backend/                  # Express 5 + MongoDB REST API
│   ├── src/
│   │   ├── Controllers/      # Request handlers (auth, projects, blogs, profile, contacts)
│   │   ├── Middleware/       # Auth (JWT cookie), validation, Multer uploads
│   │   ├── Models/           # Mongoose schemas
│   │   ├── Routes/           # Express route definitions
│   │   └── Services/         # Image storage & cleanup helpers
│   ├── uploads/              # Local image upload storage (ignored by Git)
│   ├── Server.js             # Entry point, CORS, Helmet, health check, error handler
│   ├── .env.example
│   └── package.json
├── frontend/                 # React 19 + Vite SPA
│   ├── public/
│   │   ├── favicon.svg       # Custom brand favicon
│   │   ├── site.webmanifest  # Web app manifest
│   │   └── _redirects        # Netlify / Cloudflare Pages SPA fallback
│   ├── src/
│   │   ├── admin/            # Protected admin workspace, AuthContext, LoginForm
│   │   ├── components/       # Reusable UI components & layout
│   │   ├── config/api.js     # Centralized API & media base URL config
│   │   ├── features/         # Feature sections (e.g., Hero)
│   │   ├── Pages/            # Public & login routes
│   │   └── services/         # Public API hooks & helpers
│   ├── index.html
│   ├── vercel.json           # Vercel SPA fallback & security headers
│   ├── .env.example
│   └── package.json
├── render.yaml               # Render backend deployment blueprint
├── .gitignore
└── README.md
```

## Local Development

### Prerequisites
- Node.js **20+**
- MongoDB Atlas cluster or local MongoDB instance

### 1. Configure Environment Variables

**Backend** (`backend/.env` copied from `backend/.env.example`):
```bash
cp backend/.env.example backend/.env
```
Fill in `MONGODB_URI` and a strong random `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Frontend** (`frontend/.env` copied from `frontend/.env.example`):
```bash
cp frontend/.env.example frontend/.env
```
Set `VITE_API_URL=http://localhost:3000/api`.

### 2. Install & Run

```bash
# Terminal 1 — Backend API (http://localhost:3000)
cd backend
npm install
npm run dev

# Terminal 2 — Frontend SPA (http://localhost:5173)
cd frontend
npm install
npm run dev
```

## Uploading to GitHub

1. Initialize Git at the repo root (if not already initialized):
   ```bash
   git init
   git branch -M main
   ```
2. Verify that `.env` files and `node_modules/` are **not** staged:
   ```bash
   git status
   ```
3. Commit and push to your GitHub repository:
   ```bash
   git add .
   git commit -m "Initial commit: full-stack portfolio ready for deployment"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

## Deployment Guide

For a backend hosted on Vercel, follow [the Vercel backend guide](./backend/VERCEL.md). Deploy `backend` and `frontend` as separate projects.

### Backend (Render / Railway)
1. Deploy `backend/` using the included [`render.yaml`](./render.yaml) blueprint (or configure **Root Directory:** `backend`, **Build:** `npm install`, **Start:** `npm start`, **Health Check:** `/api/health`).
2. Set environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas connection string>`
   - `JWT_SECRET=<strong random secret>`
   - `JWT_EXPIRES_IN=1d`
   - `CLIENT_ORIGIN=https://<your-frontend-domain>` (comma-separate multiple origins if needed)
   - `COOKIE_SAME_SITE=none` (required when frontend and backend are on different domains; uses `Secure` over HTTPS)

### Frontend (Vercel / Netlify)
1. Import the repository and set **Root Directory:** `frontend`.
2. **Build Command:** `npm run build` | **Output Directory:** `dist`
3. Set environment variable:
   - `VITE_API_URL=https://<your-backend-domain>/api`
4. SPA route rewrites are preconfigured via `frontend/vercel.json` (Vercel) and `frontend/public/_redirects` (Netlify / Cloudflare Pages).

## Important Production Notes

- **Uploaded Images:** `backend/uploads/` stores images on the local filesystem. On free/ephemeral hosts (Render free tier, Railway without a volume), uploaded files reset on redeploy. For permanent media storage in production, mount a persistent disk or migrate uploads to **Cloudinary** or **AWS S3 / Cloudflare R2**.
- **Admin Registration Gate:** `POST /api/users/Register` is automatically disabled (`403`) when `NODE_ENV=production` unless `ALLOW_REGISTRATION=true` is explicitly set. Temporarily enable it only to create your admin account, then set it back to `false`.
- **Rate Limiting:** Login, contact form submissions, comments, and engagement endpoints are protected with `express-rate-limit`.

