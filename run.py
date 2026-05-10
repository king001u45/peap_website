import subprocess
import os
import signal
import sys
from threading import Thread

# --- Paths ---
BASE_DIR = os.getcwd()
VENV_BIN = os.path.join(BASE_DIR, "backend/.venv/bin")
GUNICORN_EXE = os.path.join(VENV_BIN, "gunicorn")
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

# Gunicorn target: adjust 'backend.wsgi'
# to match your Django project's wsgi module
WSGI_APP = "config.wsgi:application"
GUNICORN_WORKERS = 3  # Rule of thumb: (2 × CPU cores) + 1
GUNICORN_BIND = "127.0.0.1:8000"

# Where Vite/React outputs the production build (adjust if using CRA: 'build')
FRONTEND_BUILD_DIR = os.path.join(FRONTEND_DIR, "dist")

processes = []


def stream_logs(pipe, prefix):
    """Prefix logs so you know which service is talking."""
    for line in iter(pipe.readline, b""):
        print(f"[{prefix}] {line.decode().strip()}")


def build_frontend():
    """Compile the React app into a static production build."""
    print("[*] Building React frontend for production...")
    result = subprocess.run(
        ["npm", "run", "build"],
        cwd=FRONTEND_DIR,
    )
    if result.returncode != 0:
        print("[ERROR] Frontend build failed. Aborting.")
        sys.exit(1)
    print(f"[+] Frontend build complete → {FRONTEND_BUILD_DIR}")


def setup_nginx():
    """
    Write the production Nginx config and restart the service.
    In production, Nginx serves the React static build directly
    and reverse-proxies only /api and /admin to Gunicorn.
    """
    nginx_config = f"""server {{
    listen 80;
    server_name localhost;

    # Serve React static build
    root {FRONTEND_BUILD_DIR};
    index index.html;

    # Proxy Django API and admin to Gunicorn
    location ~ ^/(api|admin) {{
        proxy_pass http://{GUNICORN_BIND};
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 90;
    }}

    # Serve React app — fall back to index.html for client-side routing
    location / {{
        try_files $uri $uri/ /index.html;
    }}

    # Cache static assets aggressively
    location ~* \\.(?:js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {{
        expires 1y;
        add_header Cache-Control "public, immutable";
    }}
}}"""

    config_path = "/etc/nginx/sites-available/peap_tech"
    enabled_path = "/etc/nginx/sites-enabled/peap_tech"
    default_path = "/etc/nginx/sites-enabled/default"

    try:
        # Check Nginx is installed
        result = subprocess.run(["which", "nginx"], capture_output=True, text=True)
        if result.returncode != 0:
            print("[*] Nginx not found. Installing...")
            subprocess.run(["sudo", "apt", "update"], check=True)
            subprocess.run(["sudo", "apt", "install", "nginx", "-y"], check=True)
        else:
            print("[+] Nginx is already installed.")

        # Write config via sudo tee
        print("[*] Writing Nginx production config...")
        echo_proc = subprocess.Popen(["echo", nginx_config], stdout=subprocess.PIPE)
        subprocess.run(
            ["sudo", "tee", config_path],
            stdin=echo_proc.stdout,
            capture_output=True,
            check=True,
        )
        echo_proc.stdout.close()

        # Remove default site, enable ours
        if os.path.exists(default_path):
            subprocess.run(["sudo", "rm", default_path], check=True)
        if not os.path.exists(enabled_path):
            subprocess.run(["sudo", "ln", "-s", config_path, enabled_path], check=True)

        # Test config syntax
        test = subprocess.run(["sudo", "nginx", "-t"], capture_output=True, text=True)
        if test.returncode != 0:
            print(f"[ERROR] Nginx config syntax error:\n{test.stderr}")
            sys.exit(1)

        # Restart and enable on boot
        print("[*] Restarting Nginx...")
        subprocess.run(["sudo", "systemctl", "restart", "nginx"], check=True)
        subprocess.run(["sudo", "systemctl", "enable", "nginx"], check=True)
        print("[+] Nginx is active at http://localhost")

    except subprocess.CalledProcessError as e:
        print(f"[ERROR] System command failed: {e}")
        sys.exit(1)


def launch():
    """Start the Gunicorn backend process and monitor it."""
    # Django: collect static files before serving
    print("[*] Running Django collectstatic...")
    venv_python = os.path.join(VENV_BIN, "python")
    subprocess.run(
        [
            venv_python,
            os.path.join(BASE_DIR, "backend/manage.py"),
            "collectstatic",
            "--noinput",
        ],
        check=True,
    )

    # Start Gunicorn
    print(f"[*] Starting Gunicorn ({GUNICORN_WORKERS} workers) on {GUNICORN_BIND}...")
    backend_proc = subprocess.Popen(
        [
            GUNICORN_EXE,
            WSGI_APP,
            "--workers",
            str(GUNICORN_WORKERS),
            "--bind",
            GUNICORN_BIND,
            "--log-level",
            "info",
            "--access-logfile",
            "-",
            "--error-logfile",
            "-",
        ],
        cwd=os.path.join(BASE_DIR, "backend"),
        env={**os.environ, "DJANGO_SETTINGS_MODULE": "config.settings.production"},
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        bufsize=1,
    )
    processes.append(("GUNICORN", backend_proc))

    # Stream Gunicorn logs
    t = Thread(target=stream_logs, args=(backend_proc.stdout, "GUNICORN"))
    t.daemon = True
    t.start()

    print("--- Production stack online ---")
    print(f"    Backend (Gunicorn): http://{GUNICORN_BIND}")
    print("    Frontend (Nginx):   http://localhost")

    # Keep main thread alive & watch for crashes
    try:
        while True:
            for name, proc in processes:
                if proc.poll() is not None:
                    print(
                        f"[CRITICAL] {name} exited with code {proc.returncode}. Shutting down."
                    )
                    cleanup()
    except KeyboardInterrupt:
        cleanup()


def cleanup():
    print("\n[*] Shutting down...")
    for name, proc in processes:
        print(f"    Stopping {name}...")
        try:
            os.kill(proc.pid, signal.SIGTERM)
        except ProcessLookupError:
            pass
    sys.exit(0)


if __name__ == "__main__":
    # Preflight checks
    if not os.path.exists(GUNICORN_EXE):
        print(f"[ABORT] Gunicorn not found at {GUNICORN_EXE}")
        print("        Install it with: pip install gunicorn")
        sys.exit(1)

    if not os.path.isdir(FRONTEND_DIR):
        print(f"[ABORT] Frontend directory not found: {FRONTEND_DIR}")
        sys.exit(1)

    # Step 1: Build React for production
    build_frontend()

    # Step 2: Configure and restart Nginx
    setup_nginx()

    # Step 3: Start Gunicorn and monitor
    launch()
