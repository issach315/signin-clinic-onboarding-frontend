# Signn Clinic Onboarding — Frontend

React + Vite frontend for the Signn clinic onboarding app.

## Stack

- React 19, React Router, Redux Toolkit
- Vite 6, Tailwind CSS
- Firebase (client SDK), React Hook Form + Zod, Leaflet

## Local development

```bash
npm install
cp .env.example .env   # fill in the values below
npm run dev
```

The dev server runs on `http://localhost:5173` and proxies `/api` to a local backend at `http://127.0.0.1:8000` (see [vite.config.js](vite.config.js)).

## Environment variables

Copy [.env.example](.env.example) to `.env` and fill in:

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Left as `/api/v1` — both the Vite dev proxy and production nginx route `/api` to the backend, so this never needs to change. |
| `VITE_FIREBASE_API_KEY` | Firebase Console → Project Settings → General → Your apps → Web app. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Same as above. |
| `VITE_FIREBASE_PROJECT_ID` | Same as above. |
| `VITE_FIREBASE_APP_ID` | Same as above. |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Cloud Console → APIs & Services → Credentials. |

## Deploying to Vercel

The backend runs on Railway, and [vercel.json](vercel.json) rewrites `/api/*` requests to it so the deployed frontend can call the API same-origin.

1. **Point the rewrite at your Railway backend.** Edit [vercel.json](vercel.json) and replace the placeholder with your actual Railway domain:

   ```json
   {
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://YOUR-RAILWAY-DOMAIN.up.railway.app/api/$1" }
     ]
   }
   ```

2. **Push this repo to GitHub** (or GitLab/Bitbucket).

3. **Import the project in Vercel.**
   - Go to [vercel.com/new](https://vercel.com/new) and import the repo.
   - Framework preset: **Vite**.
   - Root directory: this `frontend/` folder (if the repo contains other services alongside it).
   - Build command: `npm run build` (default).
   - Output directory: `dist` (default).

4. **Add environment variables** in the Vercel project settings (Settings → Environment Variables) — add each one from the table above (skip `VITE_API_BASE_URL`, it can stay `/api/v1`). Set them for Production, Preview, and Development as needed.

5. **Deploy.** Vercel builds and deploys automatically on push; you can also trigger a deploy manually from the dashboard or with the Vercel CLI:

   ```bash
   npm i -g vercel
   vercel        # preview deploy
   vercel --prod # production deploy
   ```

6. **Verify** that `/api/*` calls from the deployed site reach your Railway backend (check the Network tab), and that Firebase Auth has the Vercel domain added under **Authorized domains** in the Firebase Console.

## Other scripts

```bash
npm run build    # production build to dist/
npm run preview  # preview the production build locally
npm run lint     # run ESLint
```

## Docker

A [Dockerfile](Dockerfile) and [nginx.conf.template](nginx.conf.template) are also provided for containerized deployment (e.g. Railway), as an alternative to Vercel.
