# Hosting PEAP Technologies Locally with a Domain Name

This guide walks you through running your production Docker setup on a local machine
(in your house or office) and making it accessible from the internet via your own domain name.

---

## Overview

```
Internet → your domain → your public IP
→ router port forwards 80/443 → server local IP
→ Nginx → Django / React
```

---

## Step 1 — Find your public IP

On the machine that will run the server, open a browser and go to:

**https://whatismyip.com**

Write down that IP address — this is what the outside world uses to reach your network.
You will use it in Step 2.

> ⚠️ Home internet connections are usually assigned a **dynamic** public IP, meaning it can
> change at any time. See Step 8 (Dynamic DNS) to handle this automatically.

---

## Step 2 — Point your domain to your home IP (DNS Settings)

### What is DNS?

DNS (Domain Name System) is the system that translates a domain name like `peap.com`
into an IP address like `102.215.40.1`. When someone types your domain into a browser,
DNS tells their computer which IP to connect to.

You control your DNS through your **domain registrar** — the company you bought the
domain from. Common registrars include:

- **Namecheap** → https://namecheap.com
- **GoDaddy** → https://godaddy.com
- **Cloudflare** → https://cloudflare.com
- **Google Domains** (now Squarespace) → https://domains.squarespace.com
- **Africa-specific: Afriregister, UIXC, KCCA** (for `.ug` domains)

### Where to find your DNS settings

1. Log in to your registrar's website
2. Go to **My Domains** or **Domain List**
3. Click on your domain name
4. Look for a section called:
   - **DNS Management**
   - **Advanced DNS**
   - **DNS Records**
   - **Nameservers / Zone Editor**

> If you are using **Cloudflare** (even if you bought the domain elsewhere), your DNS
> settings are managed inside your Cloudflare dashboard under your domain →
> **DNS → Records**.

### What DNS record to add

You need to add an **A record**. An A record maps your domain name to an IPv4 address.

| Field | Value |
|---|---|
| Type | `A` |
| Name / Host | `@` (means the root domain, e.g. `peap.com`) |
| Value / Points to | Your public IP from Step 1 |
| TTL | `3600` (1 hour) or `Auto` |

To also cover `www.peap.com`, add a second record:

| Field | Value |
|---|---|
| Type | `A` |
| Name / Host | `www` |
| Value / Points to | Your public IP from Step 1 |
| TTL | `3600` or `Auto` |

### What these fields mean

- **Type** — the kind of DNS record. `A` maps a name to an IPv4 address.
- **Name / Host** — the subdomain. `@` means the root (bare domain). `www` means
  the `www` subdomain. Some registrars ask you to type the full domain here instead
  of `@` — if so, enter `peap.com.` (with a dot at the end).
- **Value / Points to** — the IP address traffic should be sent to.
- **TTL** (Time To Live) — how long DNS servers cache this record in seconds.
  Lower = faster updates if your IP changes. `3600` (1 hour) is a safe default.

### How long does it take?

DNS changes can take anywhere from **5 minutes to 48 hours** to propagate worldwide,
depending on the TTL and your registrar. Usually it's under 30 minutes.

You can check if your domain is resolving correctly by running:

```bash
dig yourdomain.com
# or
nslookup yourdomain.com
```

You should see your public IP in the answer.

---

## Step 3 — Port forward on your router

Your router blocks all incoming traffic from the internet by default (this is a good
thing — it's your firewall). You need to create **port forwarding rules** to let
web traffic through to your server.

### Log into your router

Open a browser on any device connected to your home network and go to:

- `192.168.1.1` (most common)
- `192.168.0.1` (some routers)
- `192.168.100.1` (some ISP routers)

Login credentials are usually printed on a sticker on the router itself.
Default is often `admin` / `admin` or `admin` / `password`.

### Add port forwarding rules

Find the section called **Port Forwarding**, **Virtual Servers**, or **NAT**.
Add two rules:

| Rule | Protocol | External Port | Internal IP | Internal Port |
|---|---|---|---|---|
| PEAP HTTP | TCP | 80 | 192.168.1.50 | 80 |
| PEAP HTTPS | TCP | 443 | 192.168.1.50 | 443 |

Replace `192.168.1.50` with your server's actual local IP (see Step 4).

### Find your server's local IP

Run this on the server machine:

```bash
ip a | grep 192.168
```

Look for a line like `inet 192.168.1.50/24` — that's your local IP.

---

## Step 4 — Give your server a static local IP

By default, your router assigns local IP addresses dynamically (DHCP), meaning your
server could get a different local IP after every reboot. If that happens, your port
forwarding rules point to the wrong machine and the site goes offline.

**Fix:** Reserve a fixed IP for your server in the router.

1. In your router admin panel, find **DHCP Reservation**, **Static Lease**, or
   **Address Reservation**
2. Find your server machine by its **MAC address** (a hardware ID like `b8:27:eb:12:34:56`)
3. Assign it a fixed IP (e.g. `192.168.1.50`)

To find your server's MAC address:
```bash
ip link show
# Look for the line starting with "link/ether" under your network interface
```

After saving, reboot the server and confirm it gets the same IP with `ip a`.

---

## Step 5 — Get an SSL Certificate (HTTPS)

HTTPS encrypts traffic between your users and the server. Let's Encrypt provides
free certificates via **Certbot**.

> ⚠️ Make sure Docker is **not running** when you run Certbot, as it needs port 80 free.

```bash
# Stop Docker if it's running
docker compose down

# Install Certbot
sudo apt install certbot -y

# Get your certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com
```

Certbot saves your certificates to:
```
/etc/letsencrypt/live/yourdomain.com/fullchain.pem
/etc/letsencrypt/live/yourdomain.com/privkey.pem
```

---

## Step 6 — Update your Nginx config

Replace the contents of `nginx/nginx.conf` with:

```nginx
# Redirect all HTTP traffic to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    root /usr/share/nginx/html;
    index index.html;

    # Proxy Django API and admin to Gunicorn
    location ~ ^/(api|admin) {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 90;
    }

    # React SPA fallback (client-side routing)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets aggressively
    location ~* \.(?:js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## Step 7 — Update your config files

### `backend/.env`

```env
DJANGO_SETTINGS_MODULE=config.settings.production
SECRET_KEY=your-long-random-secret-key

DB_NAME=peap_db
DB_USER=peap_user
DB_PASSWORD=your-strong-database-password
DB_HOST=db
DB_PORT=5432

ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Frontend is built with VITE_API_URL=/api (see frontend.Dockerfile).
# Do not point the SPA at http://localhost:8000 in production.

EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_HOST_USER=apikey
EMAIL_HOST_PASSWORD=your-sendgrid-key
DEFAULT_FROM_EMAIL=noreply@yourdomain.com
```

### `docker-compose.yml` — update the nginx service

Add port 443 and mount the Let's Encrypt certs:

```yaml
nginx:
  image: nginx:1.27-alpine
  ports:
    - "80:80"
    - "443:443"
  volumes:
    - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    - frontend_dist:/usr/share/nginx/html:ro
    - /etc/letsencrypt:/etc/letsencrypt:ro
  depends_on:
    backend:
      condition: service_healthy
    frontend:
      condition: service_completed_successfully
  restart: unless-stopped
```

---

## Step 8 — Handle your dynamic home IP (DDNS)

Your ISP can change your public IP at any time. When it changes, your domain stops
working because it still points to the old IP.

**Dynamic DNS (DDNS)** automatically updates your DNS record whenever your IP changes.

Install `ddclient`:

```bash
sudo apt install ddclient -y
```

The configuration depends on your registrar:

### If using Cloudflare (recommended)

```conf
# /etc/ddclient.conf
protocol=cloudflare
zone=yourdomain.com
login=your@email.com
password=your-cloudflare-api-token
yourdomain.com,www.yourdomain.com
```

### If using Namecheap

```conf
# /etc/ddclient.conf
protocol=namecheap
server=dynamicdns.park-your-domain.com
login=yourdomain.com
password=your-ddns-password
@,www
```

Start and enable the service:

```bash
sudo systemctl enable ddclient
sudo systemctl start ddclient

# Check it's working
sudo ddclient -daemon=0 -debug -verbose -noquiet
```

> 💡 **Cloudflare is the easiest registrar to use for DDNS** because it has a well
> supported API and free plan. If your domain is not already on Cloudflare, you can
> transfer the DNS management there for free without moving the domain itself —
> just change your domain's nameservers to Cloudflare's at your registrar.

---

## Step 9 — Auto-renew SSL certificates

Let's Encrypt certificates expire every 90 days. Set up a cron job to renew
automatically:

```bash
sudo crontab -e
```

Add this line:

```
0 3 * * * certbot renew --quiet && docker compose -f /home/youruser/peap_website/docker-compose.yml restart nginx
```

This runs at 3am every day, renews the cert if it's close to expiry, and restarts
Nginx to pick up the new cert.

Test that renewal works:

```bash
sudo certbot renew --dry-run
```

---

## Step 10 — Bring everything up

```bash
cd peap_website

# Build images and start all containers
docker compose --env-file backend/.env up --build -d

# Run database migrations
docker compose exec backend python manage.py migrate

# Create your admin user
docker compose exec backend python manage.py createsuperuser

# Fetch the exchange rate right away
docker compose exec backend python manage.py shell \
  -c "from core.tasks import fetch_exchange_rate; fetch_exchange_rate()"
```

Check all containers are healthy:

```bash
docker compose ps
```

Open **https://yourdomain.com** in a browser — your site is live.

---

## Useful commands after going live

```bash
# View live logs
docker compose logs -f

# Restart everything
docker compose restart

# Stop everything
docker compose down

# Pull latest code changes and rebuild
git pull
docker compose --env-file backend/.env up --build -d

# Check Nginx config is valid
docker compose exec nginx nginx -t
```

---

## Pre-launch smoke test (optional: ngrok on production stack)

Use this only to verify the **production** Docker stack before your domain and SSL are ready.
Do not run `npm run dev` or `runserver` for public access.

```bash
docker compose --env-file backend/.env up --build -d
ngrok http 80
```

Open the ngrok **https** URL in the browser. Register/login should hit `https://<tunnel>/api/...`
(same host as the SPA). `production.py` already allows ngrok hostnames and CORS via regex;
rebuild/restart after code changes:

```bash
docker compose --env-file backend/.env up --build -d
docker compose restart backend
```

For go-live, replace ngrok with your real domain in `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`.

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Login/register fails with generic error | API not reachable (wrong URL or stack down) | Use domain or `ngrok http 80`; confirm `docker compose ps` all healthy |
| CORS error on register | `CORS_ALLOWED_ORIGINS` missing your https domain | Add `https://yourdomain.com` to `backend/.env`, restart backend |
| Site not loading at all | Port forwarding not set up | Double-check router rules and local IP |
| SSL error in browser | Cert not mounted or wrong path | Check `/etc/letsencrypt` is mounted in compose |
| 502 Bad Gateway | Backend not ready yet | Run `docker compose logs backend` |
| Domain still pointing to old IP | DNS not propagated yet | Wait 30 min, check with `dig yourdomain.com` |
| DB connection error | `.env` DB vars missing or wrong | Check `DB_HOST=db` (not localhost) |
| Exchange rate showing fallback | qcluster worker not running | Check `docker compose ps` for worker container |