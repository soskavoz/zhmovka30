# Zhmovka Studio website

A fast, cinematic one-page site (static HTML, GSAP + Lenis) with a **Sveltia CMS admin panel at `/admin/`**.
No paid services. Hosting on Netlify (free plan), code on GitHub.

## What's in the box
- `content/` – every piece of text and the list of projects (edited by the admin panel, stored as JSON in Git)
- `static/uploads/` – photos and videos you upload through the admin
- `static/admin/` – the admin panel (`index.html` + `config.yml`)
- `build.js` – turns `content/` into the website in `dist/` (no dependencies)
- `netlify.toml` – build settings, redirects from old service pages, caching

## 1. Put it on GitHub
1. Create a new empty repository on github.com (private is fine).
2. Unzip this project, then in the folder run:
   `git init && git add . && git commit -m "New Zhmovka Studio site" && git branch -M main`
   `git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git && git push -u origin main`
   (Or use GitHub Desktop / drag-and-drop upload on github.com.)
3. **Edit `static/admin/config.yml`** and replace `YOUR_GITHUB_USERNAME/YOUR_REPOSITORY` with your real repo, then commit.

## 2. Deploy on Netlify
1. Netlify → Add new site → Import from Git → pick the repo.
2. Build command `npm run build`, publish directory `dist` (already set in `netlify.toml`).
3. Deploy. Forms work automatically: submissions appear under Site → Forms ("booking"). Turn on email notifications there so inquiries reach you.
4. Add your domain under Domain management (zhmovkastudio.com). Keep the old site live until you are happy with the new one.

## 3. Log in to the admin (`https://your-site/admin/`)
Sveltia CMS saves changes as commits to your GitHub repo; Netlify then rebuilds the site (about a minute).
Pick one sign-in method (check Sveltia's README for the current steps):
- **GitHub token:** create a fine-grained personal access token on GitHub limited to this repo with "Contents: read and write", and use "Sign in with token" on the login screen. Simplest, no setup on Netlify.
- **GitHub OAuth through Netlify:** register an OAuth app on GitHub, then add it under Netlify → Site configuration → Access & security → OAuth.
Only people with write access to the repo can log in.

## 4. Using the admin
- **Portfolio projects:** New project → title, category, description, cover, gallery photos (drag to reorder), optional video, "Show on homepage", and Order (lower number first). Delete or replace images inside the project; the Media library tab manages all files.
- **Site content:** Homepage (hero image/video, headline, text, services, steps), Portfolio page text, About me (bio, profile photo, equipment), Pricing (add, remove and drag packages), Contact and social links, SEO, Footer and legal.
- Prices and your email start empty so nothing is invented. Until you fill them in, pricing shows "Ask for a quote" and the email line is hidden.

## Tips
- Resize photos to about 2400 px on the long edge (JPG, under 1 MB each) before uploading to keep the site quick. Keep videos short and under about 20 MB.
- Copy your old site's photos into the admin Media library, then add them to projects.
- Link preview image: upload a 1200×630 image under SEO.

## Edit locally (optional)
`npm run build` builds into `dist/`; `npm start` serves it at http://localhost:3000. For the admin locally, open `/admin/` in Chrome or Edge and choose "Work with Local Repository". (The booking form only works once deployed on Netlify.)

## Adding a category
The eight categories (Events, Portraits, Family, Business, Sports, Kids, Video, Other) are fixed in two places: `CATS` in `build.js` and the category `options` in `static/admin/config.yml`. Change both together.
