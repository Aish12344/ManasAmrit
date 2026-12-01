# manasAmrit v2.0 (Supabase Database Edition)

Clean, publish-ready React + Vite devotional reader powered by **Supabase (PostgreSQL)**—no heavy static JSON files bundled inside the frontend.

## Quick Setup (VS Code PowerShell)

### 1. Create Supabase tables
1. Create a free project at [supabase.com](https://supabase.com/) (Mumbai region recommended).
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and click **Run**.

### 2. Add your Supabase keys
Copy `.env.example` to `.env.local` in the root folder (next to `package.json`) and fill in your keys from **Project Settings → API**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

### 3. Install, seed the database once, and run locally
```powershell
npm install
npm run seed:supabase
npm run dev
```

`npm run seed:supabase` uploads:
- All 7 verified texts with Hindi & English meanings (`Hanuman Chalisa`, `Bajrang Baan`, `Shri Ram Stuti`, `Shri Ram Raksha Stotra`, `Shri Ram Aarti`, `Hanuman Aarti`, `Pushpanjali`)
- All 7 Kands of Shri Ramcharitmanas (including Kishkindha Kaand & Lanka Kaand) in Unicode Devanagari from [bhavykhatri/DharmicData](https://github.com/bhavykhatri/DharmicData)

### 4. Publish live (Vercel / Netlify)
1. Push this folder to GitHub (`.env.local` is ignored automatically by `.gitignore`).
2. Import the repository on Vercel or Netlify.
3. Add only these two Environment Variables in Vercel/Netlify:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**.
