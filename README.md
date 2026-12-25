# Maddheshiya Chasma Ghar website

Next.js website for https://maddheshiyachasmaghar.store.

| Folder | What it is |
| --- | --- |
| `client/` | The website (Next.js, Tailwind CSS). The 7 core pages are static and need no backend. |
| `deploy/nginx/` | Nginx config for the VPS |
| `server/` | Optional CMS backend (Express, MongoDB). See [Optional CMS](#optional-cms). |

Shop name, address, phone, hours, menu and services live in one file: `client/src/lib/site-config.ts`.

## Local setup

Needs Node.js 20 or newer.

```bash
cd client
npm ci
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

Checks before every release:

```bash
npm run lint
npm run typecheck
npm run build
```

## Environment variables

Set these in `client/.env.production` on the server, then rebuild. `NEXT_PUBLIC_` values are baked in at build time, so a restart alone changes nothing.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_GA_ID` | No | GA4 measurement ID (`G-...`). Empty means analytics is not loaded. |
| `NEXT_PUBLIC_GSC_VERIFICATION` | No | Search Console HTML tag token. Empty means no tag. |

The CMS variables are explained in `client/.env.example`.

GA4 receives `call_click`, `whatsapp_click` and `direction_click` with `page_path` and `button_location`. To see `button_location` in reports, register it in GA4 under Admin > Custom definitions.

## Replacing photos

The Home page shows the photos uploaded in the live admin panel (Admin > Gallery) and refreshes within about 5 minutes. They appear in a slider (up to 9 photos), store photos first, in display order. Only photos uploaded on the live site are used, not ones uploaded from a local computer. Without any, the placeholder files below are shown.

The other pages always use the files:

Overwrite the file in `client/public/images/`, keep the same name, then build and restart. Use landscape 4:3 JPGs of 1600 x 1200 px, under about 500 KB each.

`storefront.jpg`, `interior.jpg`, `frame-display.jpg`, `lens-fitting.jpg`, `repair-counter.jpg`

## Deploying to a VPS

These steps assume Ubuntu or Debian with sudo access. Do them in this order: Nginx must not reference the certificate before Certbot has created it.

### 1. DNS

At your domain provider, point both names to the VPS:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | your VPS IPv4 address |
| A | `www` | your VPS IPv4 address |

Add matching `AAAA` records only if the VPS has a working IPv6 address, and delete old ones that point elsewhere. Check before continuing:

```bash
dig +short maddheshiyachasmaghar.store
dig +short www.maddheshiyachasmaghar.store
```

### 2. Install software

```bash
sudo apt update
sudo apt install -y nginx certbot git curl
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

If a firewall is active: `sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full'`.

### 3. Build and start the website

```bash
sudo mkdir -p /var/www/maddheshiya && sudo chown "$USER" /var/www/maddheshiya
git clone <your-repository-url> /var/www/maddheshiya
cd /var/www/maddheshiya/client
cp .env.example .env.production     # fill in GA4 and Search Console values
npm ci
npm run build
pm2 start npm --name maddheshiya-web -- start
pm2 save
pm2 startup                         # run the command it prints
curl -I http://127.0.0.1:3000       # expect 200
```

The app listens only on 127.0.0.1:3000, so visitors always go through Nginx.

### 4. Nginx over HTTP only

```bash
cd /var/www/maddheshiya
sudo mkdir -p /var/www/certbot
sudo cp deploy/nginx/01-http-only.conf /etc/nginx/sites-available/maddheshiya
sudo ln -s /etc/nginx/sites-available/maddheshiya /etc/nginx/sites-enabled/maddheshiya
sudo nginx -t && sudo systemctl reload nginx
```

### 5. SSL certificate

One command covers both hostnames and reloads Nginx after every renewal:

```bash
sudo certbot certonly --webroot -w /var/www/certbot --cert-name maddheshiyachasmaghar.store -d maddheshiyachasmaghar.store -d www.maddheshiyachasmaghar.store --deploy-hook "systemctl reload nginx"
```

### 6. Final Nginx config

Only after step 5 succeeded:

```bash
sudo cp deploy/nginx/02-site.conf /etc/nginx/sites-available/maddheshiya
sudo nginx -t && sudo systemctl reload nginx
```

`nginx -t` may warn that `listen ... http2` is deprecated on Nginx 1.25.1 or newer. It still works.

### 7. Check

```bash
curl -I "http://www.maddheshiyachasmaghar.store/contact?a=1"   # one 301 to https://maddheshiyachasmaghar.store/contact?a=1
curl -I "https://www.maddheshiyachasmaghar.store/contact?a=1"  # one 301 to the same URL
curl -I https://maddheshiyachasmaghar.store/                   # 200
curl -I https://maddheshiyachasmaghar.store/no/such/page       # 404
sudo certbot renew --dry-run                                   # tests renewal
systemctl list-timers | grep certbot                           # renewal timer is active
```

Then submit `https://maddheshiyachasmaghar.store/sitemap.xml` in Search Console.

## Updating

```bash
cd /var/www/maddheshiya
git rev-parse HEAD                  # note this: it is your rollback version
git pull --ff-only
cd client
rm -rf .next.previous && cp -r .next .next.previous
npm ci && npm run build && pm2 restart maddheshiya-web
```

Open pages may misbehave for the minute the build takes, so update at a quiet time. If the build fails, do not restart; roll back instead.

## Rollback

Fast rollback to the previous build:

```bash
cd /var/www/maddheshiya
git checkout <previous-commit>
cd client
npm ci
rm -rf .next && mv .next.previous .next
pm2 restart maddheshiya-web
```

If `.next.previous` is missing, run `npm run build` instead of the `rm`/`mv` line. Run `git checkout main` before the next update. Logs: `pm2 logs maddheshiya-web` and `/var/log/nginx/error.log`.

## Scroll animations

- `client/src/components/motion/SiteMotion.tsx` runs Locomotive Scroll and GSAP ScrollTrigger. Sections opt in with the `data-*` attributes listed at the top of that file.
- `client/src/components/motion/glasses-scene.ts` is the three.js glasses on the home page.
- `client/src/components/motion/Intro.tsx` is the opening animation, shown once per browser session. To remove it, delete `<Intro />` from `client/src/app/(site)/layout.tsx`.
- The scripts load after the page is ready. Visitors with "reduce motion" switched on, or without JavaScript or WebGL, get the same content without animation.
- Photos from Admin > Gallery appear on the home page automatically: the first 12 in the scroll scene at the top, any others (up to 200 in total) in a photo wall further down.

## Optional CMS

The repository also has an admin panel (`/admin`) and pages for products, brands, services, blog, FAQ, gallery, reviews and booking. They need the Express backend and MongoDB. These public pages return 404 unless `NEXT_PUBLIC_ENABLE_CMS=true`.

**They are off because the sample content is invented**: brands, prices, offers, customer reviews, "free" eye tests and qualified staff. Before turning them on, sign in to the admin panel and replace or delete all of it, including the texts of the privacy and return policies. Do not publish area pages that only repeat the same text for different towns.

To use only the admin panel, run the server (see `server/.env.example`) and set `BACKEND_ORIGIN`. To publish the pages too, set all CMS variables in `client/.env.example` and rebuild.

Name, address, phone, hours and map always come from `site-config.ts`, even when the CMS is on. Changing them in the admin panel does not change the website. The Google Analytics and verification fields in the admin panel are not used either; use the environment variables above.
