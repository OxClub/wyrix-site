# wyrix.in website

Static site for GitHub Pages. `CNAME` already contains `wyrix.in`.

1. Create a new GitHub repo and upload everything in this folder to the `main` branch (keep `.nojekyll` and `CNAME`).
2. Repo Settings > Pages > Deploy from branch `main` / root. Custom domain: `wyrix.in`, then Enforce HTTPS.
3. At your domain registrar add A records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153, and a CNAME `www` to `YOUR-USERNAME.github.io`.
4. In Google Search Console add `https://wyrix.in/` and submit `https://wyrix.in/sitemap.xml`.
