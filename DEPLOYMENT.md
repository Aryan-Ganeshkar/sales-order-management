# Deployment Guide — GitHub + Vercel (Frontend) + Render (Backend) + MongoDB Atlas

This project has two parts that deploy separately:
- **Frontend** (React/Vite) → **Vercel**
- **Backend** (Express/MongoDB) → **Render** (Vercel doesn't run a persistent Express server well; Render is the free, simple fit for this kind of API)
- **Database** → **MongoDB Atlas** (free cloud MongoDB, since your laptop's local MongoDB isn't reachable from the internet)

Follow these steps in order — database first, then backend, then frontend — because each step needs a value from the previous one.

---

## Step 1 — Push the project to GitHub

Open a terminal in the **root** `sales-order-management` folder (the one containing both `backend/` and `frontend/`):

```bash
git init
git add .
git commit -m "Initial commit - Sales Order Management System"
```

Create a new empty repository on GitHub (github.com → New Repository → don't initialize with README), then:

```bash
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

`.env` files are already in `.gitignore` in both folders, so your secrets won't be pushed — good. GitHub will only have `.env.example` files.

---

## Step 2 — Create a free MongoDB Atlas database

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a **free M0 cluster** (any provider/region is fine).
3. **Database Access** → add a new database user (username + password — save these).
4. **Network Access** → add IP address → choose **"Allow access from anywhere"** (`0.0.0.0/0`) so Render can connect.
5. **Connect** → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Add your database name before the `?`, e.g.:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/sales_order_management?retryWrites=true&w=majority
   ```
   Keep this string handy — you'll paste it into Render as `MONGO_URI`.

---

## Step 3 — Deploy the backend to Render

1. Go to https://render.com and sign up (you can sign in with GitHub directly).
2. **New** → **Web Service** → connect your GitHub repo.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Add these **Environment Variables** (Render dashboard → Environment tab):
   ```
   PORT=5000
   NODE_ENV=production
   MONGO_URI=<your MongoDB Atlas connection string from Step 2>
   JWT_SECRET=<any long random string, e.g. generate one at randomkeygen.com>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```
   (You'll update `CLIENT_URL` again in Step 5 once your Vercel URL exists.)
5. Click **Create Web Service**. Render will build and deploy — takes a couple of minutes.
6. Once live, copy your backend URL, e.g. `https://sales-order-backend.onrender.com`.
7. Seed the database with sample data. Render's free tier gives you a **Shell** tab on the service page — open it and run:
   ```bash
   npm run seed
   ```
   (Or run `npm run seed` locally once, pointed at the same `MONGO_URI` via your local `.env` — either works, since it's the same Atlas database.)

Test it: open `https://<your-backend>.onrender.com/api/health` in a browser — you should see `{"success":true,"message":"API is healthy"}`.

> Note: Render's free tier "spins down" after inactivity, so the first request after idling can take ~30-50 seconds to wake up. This is normal on the free plan.

---

## Step 4 — Deploy the frontend to Vercel

1. Go to https://vercel.com and sign up with GitHub.
2. **Add New** → **Project** → import the same GitHub repo.
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (Vercel usually auto-detects this)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add this **Environment Variable**:
   ```
   VITE_API_BASE_URL=https://<your-backend>.onrender.com/api
   ```
   (Use the exact Render URL from Step 3, with `/api` at the end.)
5. Click **Deploy**. After a minute or two you'll get a live URL like:
   ```
   https://sales-order-management.vercel.app
   ```

`frontend/vercel.json` is already included in this project — it makes page refreshes work correctly on routes like `/orders` (without it, refreshing a non-home route would 404).

---

## Step 5 — Connect the two: update backend CORS

Now that you have your real Vercel URL, go back to **Render → your backend service → Environment**, and update:
```
CLIENT_URL=http://localhost:5173,https://sales-order-management.vercel.app
```
(Comma-separated — this keeps local dev working too. Use your actual Vercel URL.)

Save — Render will automatically redeploy with the new value.

---

## Step 6 — Test the live app

1. Open your Vercel URL.
2. Log in with the seeded admin account:
   ```
   Email: admin@example.com
   Password: password123
   ```
3. Check that Orders, Dashboard, and Create Order all load real data from the Render backend.

If login fails or you see a network/CORS error in the browser console (F12 → Console/Network tab):
- Double-check `VITE_API_BASE_URL` in Vercel exactly matches your Render URL + `/api`.
- Double-check `CLIENT_URL` in Render exactly matches your Vercel URL (no trailing slash).
- Make sure you ran `npm run seed` against the Atlas database (Step 3.7) — otherwise there's no admin user to log in with.

---

## Redeploying after future code changes

Both Vercel and Render auto-redeploy whenever you `git push` to the `main` branch — no manual redeploy needed. Just:
```bash
git add .
git commit -m "your change description"
git push
```

---

## Quick Reference — What goes where

| Variable | Where | Value |
|----------|-------|-------|
| `MONGO_URI` | Render (backend) | MongoDB Atlas connection string |
| `JWT_SECRET` | Render (backend) | Any long random string |
| `CLIENT_URL` | Render (backend) | Your Vercel frontend URL(s), comma-separated |
| `VITE_API_BASE_URL` | Vercel (frontend) | Your Render backend URL + `/api` |
