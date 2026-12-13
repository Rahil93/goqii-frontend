# GOQII Tasks — Frontend

React 19 + Vite frontend (Ant Design UI) for the GOQII task manager. It talks to a separate CakePHP 5 API.

## Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (required by Vite 8), with npm
- The GOQII backend API running locally, by default at `http://goqii.test` (for example via Laragon, or `bin/cake server -p 8765`; the address is configurable in `.env`). Set it up and seed its database first, following the backend project's own instructions.

## Run it locally

1. **Clone the repository**

   ```bash
   git clone https://github.com/Rahil93/goqii-frontend.git
   cd goqii-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Create your environment file**

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell use `Copy-Item .env.example .env`.

   `.env` is git-ignored, so each developer keeps their own settings. It has two variables:

   | Variable            | Default             | What it does |
   |---------------------|---------------------|--------------|
   | `VITE_API_BASE_URL` | `/api`              | Base URL the app calls. Keep `/api` so requests go through the Vite proxy. Use an absolute URL only if the backend sends CORS headers (its origin is then added to the production CSP `connect-src`). |
   | `API_PROXY_TARGET`  | `http://goqii.test` | Where the dev and preview servers forward `/api` requests. |

   `API_PROXY_TARGET` has no `VITE_` prefix on purpose: only `VITE_` variables are bundled into the browser code, and this one is needed only by the Vite server. If it's unset, the proxy falls back to `http://goqii.test`.

   Restart `npm run dev` after changing `.env`.

4. **Start the backend**, and check that `http://goqii.test/api` responds.

   If you serve the API somewhere else (e.g. `bin/cake server -p 8765`), set `API_PROXY_TARGET=http://localhost:8765` in `.env`. You don't need to edit `vite.config.js`.

5. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open the URL Vite prints (by default http://localhost:5173).

6. **Log in** with a seeded account:

   | Role  | Email               | Password    |
   |-------|---------------------|-------------|
   | Admin | `admin@example.com` | `Admin@123` |
   | User  | `user@example.com`  | `User@123`  |

## Available scripts

| Command           | What it does                                  |
|-------------------|-----------------------------------------------|
| `npm run dev`     | Start the Vite dev server with hot reload     |
| `npm run build`   | Build for production into `dist/`             |
| `npm run preview` | Serve the production build locally            |
| `npm run lint`    | Run ESLint                                    |

## Troubleshooting

- **Network error / 502 on login:** the backend isn't reachable at the proxy target (`http://goqii.test` by default). Make sure Laragon (or `bin/cake server`) is running, or set `API_PROXY_TARGET` in `.env` to where the API actually runs, then restart `npm run dev`.
- **Port 5173 already in use:** Vite will pick the next free port; use the URL it prints.
