# Crimson Tiers — setup guide (free starter)

This is a ready-to-customise Minecraft PvP tier-list website. It includes a public leaderboard, five gamodes, player search, Supabase database integration, and a protected admin login/editor.

## What you need
- A computer (Windows is easiest)
- A free GitHub account
- A free Supabase account
- A free Vercel account

## 1. Create the database
1. Open https://supabase.com and create a new project.
2. Choose a project name and save the database password somewhere safe.
3. Wait for the project to finish setting up.
4. Open **SQL Editor** → **New query**.
5. Open `supabase/schema.sql` from this project, copy all its contents into the SQL editor, and click **Run**.

## 2. Create your admin login
1. In Supabase, open **Authentication** → **Users** → **Add user**.
2. Create your admin email and a strong password. Keep these private.
3. Open **SQL Editor** and run this query, replacing the email:
   `insert into public.admins (user_id) select id from auth.users where email = 'YOUR_ADMIN_EMAIL';`
4. Only this authorised account can change rankings. Do not share your admin password.

## 3. Connect the website
1. In Supabase, open **Project Settings** → **API** (or **Data API**).
2. Copy the Project URL and the publishable/anon public key. Never use the `service_role` or secret key in the website.
3. In this project folder, make a copy of `.env.example` named `.env`.
4. Put your values in it:
   - `VITE_SUPABASE_URL=your project URL`
   - `VITE_SUPABASE_ANON_KEY=your publishable/anon key`

## 4. Run on your computer
Install Node.js LTS from https://nodejs.org. Then open a terminal in this folder and run:

```bash
npm install
npm run dev
```

Open the local address shown in the terminal (usually http://localhost:5173).

## 5. Publish free with Vercel
1. Upload this project to a new GitHub repository.
2. Sign in at https://vercel.com with GitHub and import that repository.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. In Vercel project Settings → Environment Variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with the same values.
5. Deploy. Vercel will give you a public website address.

## 6. Use your admin panel
Open your public site → **Admin login** → sign in with the admin user you created. You can add, edit and delete player entries. The public leaderboard updates from the database.

## Important notes
- The site starts with clearly labelled demo entries until Supabase is connected.
- This is a starter template, not an already-published website. You must connect your own Supabase and Vercel accounts to make it public.
- Free plans have usage limits and terms that can change.
- Do not put private keys, database passwords, or admin credentials in public code.
- Minecraft is a trademark of Mojang Studios. This is an independent community project and is not official.
