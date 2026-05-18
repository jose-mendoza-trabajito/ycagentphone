# callmyagent-hackathon

## Supabase Setup

### Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

### Google OAuth — Company auth

1. In the Supabase Dashboard go to **Authentication → Providers → Google**.
2. Enable the provider and paste your Google OAuth **Client ID** and **Client Secret** (create them at [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials).
3. Add the following **Redirect URLs** in Supabase Dashboard → **Authentication → URL Configuration → Redirect URLs**:

   | Environment | URL |
   |-------------|-----|
   | Local dev   | `http://localhost:5173/company/home` |
   | Production  | `https://<your-domain>/company/home` |

4. In your Google OAuth consent screen, add the same origins to **Authorized JavaScript origins** and the Supabase callback URL to **Authorized redirect URIs** (Supabase shows you the exact callback URL in the provider settings page).

---

## Manual QA checklist — Company auth

Run these checks after deploying or on local dev (`npm run dev`):

### Email / password flows
- [ ] `/company/register` → fill form → submit → lands on `/company/home`
- [ ] In Supabase Dashboard → Authentication → Users → inspect the new user's `raw_user_meta_data`: should contain `role: "company"` and `user_type: "company"`
- [ ] `/company/login` → sign in with same credentials → lands on `/company/home`

### Google OAuth flows
- [ ] `/company/register` → "Sign up with Google" → completes OAuth → lands on `/company/home`
- [ ] Inspect the Google user's `raw_user_meta_data` in Supabase Dashboard: `role` and `user_type` should be `"company"` (patched on first load of `/company/home`)
- [ ] `/company/login` → "Continue with Google" → completes OAuth → lands on `/company/home`

### Session protection
- [ ] Visit `/company/home` while logged out → redirects to `/company/login`
- [ ] While authenticated as company, visit `/company/login` → redirects to `/company/home`
- [ ] While authenticated as company, visit `/company/register` → redirects to `/company/home`

### Landing page
- [ ] "I am a Company" hero button → navigates to `/company/login` (no alert)
- [ ] "For Companies" navbar link → navigates to `/company/login` (no alert)
- [ ] Candidate `/register` and `/login` pages are unchanged (no Google button, redirect to `/phone` on register)
- [ ] Logged-in candidate → landing redirects to `/jobs`
- [ ] Logged-in company user → landing stays on `/` and shows public jobs
