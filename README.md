# Fika Break

A weekly 20-minute coffee with people you haven't met yet. Toronto pilot, King & Bay.

Plain static website: `index.html`, `style.css`, `script.js`. No build step, no npm.
Double-click `index.html` to open it in a browser.

## Connect the sign-up form to Supabase (one time)

1. Create a free project at supabase.com.
2. Open **SQL Editor → New query**, paste all of `supabase-setup.sql`, click **Run**.
3. Open **Project Settings → API Keys** and copy the **Project URL** and the **publishable** key
   (called the **anon** key on older projects).
4. Paste both at the top of `script.js` (`SUPABASE_URL` and `SUPABASE_ANON_KEY`) and save.

Sign-ups then appear in **Table Editor → members**. The public key can only add sign-ups;
it can't read, change or delete them.

## Put it online

Any static host works, as the three files are the whole site. For example, drag the folder onto
Netlify Drop (app.netlify.com/drop), or import the repo on Vercel with no build settings.
