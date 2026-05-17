Great! Here's what you need to copy to the Windows machine:

**1. Copy the project folder** — everything except the heavy stuff:
```bash
# On Linux, create a clean copy without venv and node_modules
rsync -av --exclude='backend/.venv' --exclude='frontend/node_modules' --exclude='backend/staticfiles' ~/PROJECTS/Peap/peap_website/ /path/to/destination/
```

Or just zip it up:
```bash
cd ~/PROJECTS/Peap
zip -r peap_website.zip peap_website --exclude "*/\.venv/*" --exclude "*/node_modules/*" --exclude "*/staticfiles/*"
```

**2. On the Windows machine:**
- Install Docker Desktop from https://docker.com/products/docker-desktop
- Make sure it's running
- Copy the zip, extract it
- Open PowerShell in the project folder and run:

```powershell
docker compose --env-file backend/.env up --build -d
```

That's it. Docker will rebuild everything on Windows and the site will be on `http://localhost`.

The only file to double-check before running is `backend/.env` — make sure `DB_HOST=db` (not `localhost`) since you changed it back and forth during testing.
