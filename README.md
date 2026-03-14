# 🌱 NoHunger — Share Food, Spread Hope

> A real-time food sharing platform built for UN SDG 2 (Zero Hunger). Connects food donors with receivers using live maps, real-time updates, and portion tracking.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🗺 Live Map | Real-time map showing donor locations and available food |
| 🍽 Food Listings | Donors post food with photo, description, portions, and contact |
| ⚡ Real-time Updates | Listings update instantly when food is claimed (like Uber Eats) |
| 👥 Portion Control | Receivers claim exact portions — remainder stays visible for others |
| 📊 Donor Dashboard | Track active listings, claims, and total people served |
| 📦 Receiver Dashboard | Browse nearby food sorted by distance + claim history |
| 🔐 Auth | Secure signup/login with role selection (Donor or Receiver) |

---

## 🚀 Quick Start

### Step 1 — Clone & Install

```bash
# After unzipping the project
cd nohunger
npm install
```

### Step 2 — Set up Supabase (FREE) — See detailed guide below

### Step 3 — Add environment variables

```bash
cp .env.example .env
# Edit .env and add your Supabase URL and anon key
```

### Step 4 — Run locally

```bash
npm run dev
# Open http://localhost:5173
```

---

## 🗄 Supabase Setup — Step by Step (FREE)

### STEP 1: Create a Supabase Account

1. Go to **https://supabase.com**
2. Click **"Start your project"** → Sign up with GitHub or email
3. It's completely **free** — no credit card needed

---

### STEP 2: Create a New Project

1. Click **"New Project"**
2. Fill in:
   - **Name:** `nohunger`
   - **Database Password:** Choose a strong password (save it!)
   - **Region:** Choose closest to you (e.g., Southeast Asia)
3. Click **"Create new project"**
4. Wait ~2 minutes for it to spin up

---

### STEP 3: Run the Database Schema

1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New Query"**
3. Open the file `supabase_schema.sql` from this project
4. **Copy the entire contents** and paste into the SQL editor
5. Click **"Run"** (▶ button)
6. You should see: *"Success. No rows returned"*

This creates:
- `profiles` table — stores user name, phone, role
- `food_listings` table — stores all food donations with location
- `food_claims` table — tracks who claimed what
- `food-photos` storage bucket — stores food images
- Row Level Security policies — protects your data
- Realtime enabled on key tables

---

### STEP 4: Get Your API Keys

1. In the left sidebar, click **"Project Settings"** (gear icon)
2. Click **"API"**
3. You'll see:
   - **Project URL** → This is your `VITE_SUPABASE_URL`
   - **anon public** key → This is your `VITE_SUPABASE_ANON_KEY`

---

### STEP 5: Add Keys to Your Project

1. In your project folder, create a `.env` file:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

2. Replace the values with your actual keys from Step 4

---

### STEP 6: Enable Email Auth (Allow Signups)

1. Go to **Authentication** → **Providers** in Supabase dashboard
2. Make sure **Email** is enabled (it is by default)
3. For development, go to **Authentication** → **Settings**
4. Turn **OFF** "Enable email confirmations" (so users don't need to verify email during testing)
5. Click **Save**

---

### STEP 7: Enable Realtime

1. Go to **Database** → **Replication** in the left sidebar
2. Under **"Tables"**, find `food_listings` and click the toggle to enable replication
3. Do the same for `food_claims`

---

### STEP 8: Verify Storage Bucket

1. Go to **Storage** in the left sidebar
2. You should see a bucket called `food-photos`
3. If not, click **"New bucket"**:
   - Name: `food-photos`
   - Toggle **Public bucket** ON
   - Click **Create bucket**

---

### STEP 9: Run the App!

```bash
npm run dev
```

Open **http://localhost:5173** — your app is live! 🎉

---

## 🌐 Deploy for FREE (Vercel)

### Option A: Vercel (Recommended)

1. Push your project to GitHub
2. Go to **https://vercel.com** → Sign up free
3. Click **"New Project"** → Import your GitHub repo
4. Add environment variables:
   - `VITE_SUPABASE_URL` = your URL
   - `VITE_SUPABASE_ANON_KEY` = your anon key
5. Click **Deploy** → Done! Free custom URL

### Option B: Netlify

1. Push to GitHub
2. Go to **https://netlify.com** → Sign up free
3. **"Add new site"** → Import from Git
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Add environment variables in Site Settings
7. Click **Deploy**

---

## 🏗 Project Structure

```
nohunger/
├── src/
│   ├── lib/
│   │   └── supabase.js          # Supabase client + helpers
│   ├── contexts/
│   │   └── AuthContext.jsx      # Global auth state
│   ├── components/
│   │   ├── Navbar.jsx           # Top navigation
│   │   ├── DonateModal.jsx      # Food donation form
│   │   └── ClaimModal.jsx       # Food claiming form
│   ├── pages/
│   │   ├── Landing.jsx          # Homepage
│   │   ├── Login.jsx            # Login page
│   │   ├── Signup.jsx           # Signup with role selection
│   │   ├── DonorDashboard.jsx   # Donor view with map
│   │   └── ReceiverDashboard.jsx # Receiver view with map
│   ├── App.jsx                  # Routes + protected routes
│   ├── main.jsx                 # App entry point
│   └── index.css                # Global design system
├── supabase_schema.sql          # Database setup SQL
├── .env.example                 # Environment template
└── package.json
```

---

## 🔄 How the Real-time Works

1. **Donor posts food** → Inserted to `food_listings` → Appears on all receiver maps instantly
2. **Receiver claims all** → `status` set to `'claimed'` → Removed from map for everyone
3. **Receiver claims partial** → `remaining_people` decremented → Map marker updates with new count
4. **Supabase Realtime** sends PostgreSQL change events to all connected clients via WebSocket

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| Map | Leaflet + React-Leaflet |
| Backend/DB | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Realtime | Supabase Realtime (WebSocket) |
| Notifications | React Hot Toast |
| Icons | Lucide React |
| Fonts | Playfair Display + Plus Jakarta Sans |

---

## 🐛 Troubleshooting

**"Missing Supabase environment variables"**
→ Make sure your `.env` file exists and has both keys

**Map not loading**
→ Check if location permissions are enabled in your browser

**Photos not uploading**
→ Make sure the `food-photos` bucket exists and is set to Public

**Can't sign up**
→ Check if email confirmations are disabled in Supabase Auth settings

**Listings not updating in real-time**
→ Make sure Replication is enabled for `food_listings` and `food_claims` tables

---

## 📄 License

MIT — Free to use, modify, and deploy.

Built with 💚 for UN SDG 2 — Zero Hunger
