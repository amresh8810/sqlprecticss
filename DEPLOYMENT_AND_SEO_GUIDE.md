# SQL Revision Lab – Deployment & Google Search Ranking Guide

## 1. Deploy to Vercel (Recommended – Free & Fast)

1. Push this project to a GitHub repository.
2. Open [vercel.com](https://vercel.com) -> **Add New Project** -> Import your GitHub repo.
3. Confirm build settings (auto-detected from `package.json` and `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Set Environment Variables (in Vercel **Project Settings -> Environment Variables**):
   - `VITE_SITE_URL` = `https://your-domain.com` (or your `https://your-app.vercel.app` URL) — automatically populates absolute URLs in `dist/sitemap.xml`, `dist/robots.txt`, canonical links, and OpenGraph cards during build.
   - `VITE_GOOGLE_SITE_VERIFICATION` = *(Optional)* Google Search Console verification token.
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` = *(Optional)* If enabling cloud progress sync.
5. Click **Deploy**. `vercel.json` handles SPA clean URLs (`/practice-arena`, `/interview-prep`, `/curriculum/mod-08-window-functions`), WASM MIME types (`/sql-wasm.wasm`), and immutable asset caching.

---

## 2. Google Search Console Setup (For Google Indexing & Ranking)

1. Go to [Google Search Console](https://search.google.com/search-console).
2. Add your live domain (prefer **Domain property** via DNS TXT record, or **URL prefix** using the `VITE_GOOGLE_SITE_VERIFICATION` env var and redeploying).
3. Open **Sitemaps** in the left sidebar and submit:
   `https://your-domain.com/sitemap.xml`
4. Use **URL Inspection** to test and click **Request Indexing** on key landing URLs:
   - `/`
   - `/practice-arena`
   - `/interview-prep`
   - `/curriculum/mod-08-window-functions`
5. Verify Rich Results (`WebApplication`, `Course`, `FAQPage` JSON-LD) at [Google Rich Results Test](https://search.google.com/test/rich-results).

---

## 3. Ongoing SEO Best Practices for Higher Ranking

- **Custom Domain**: Connect a relevant custom domain (e.g., `sqlrevisionlab.com`) in Vercel **Settings -> Domains** for stronger trust signals than `.vercel.app` subdomains.
- **Core Web Vitals**: Lazy-loaded workspace tabs keep initial JS minimal while caching `sql-wasm.wasm` immutably. Verify scores in [PageSpeed Insights](https://pagespeed.web.dev/).
- **Backlinks & Sharing**: Share direct deep links like `/practice-arena` and `/interview-prep` on LinkedIn, GitHub README, dev communities, and YouTube SQL tutorials so Google discovers external authority links.
