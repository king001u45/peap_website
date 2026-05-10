import subprocess
import os


def setup_nginx_gateway():
    """
    Automates Nginx installation and configuration for a
    Django (8000) and React (3000) reverse proxy setup.
    """

    # Define the configuration string exactly as discussed
    nginx_config = """server {
    listen 80;
    server_name localhost;

    location ~ ^/(api|admin) {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}"""

    config_path = "/etc/nginx/sites-available/peap_tech"
    enabled_path = "/etc/nginx/sites-enabled/peap_tech"
    default_path = "/etc/nginx/sites-enabled/default"

    try:
        # 1. Check if Nginx is installed
        check_install = subprocess.run(
            ["which", "nginx"], capture_output=True, text=True, check=True
        )

        if check_install.returncode != 0:
            print("[*] Nginx not found. Installing...")
            subprocess.run(["sudo", "apt", "update"], check=True)
            subprocess.run(["sudo", "apt", "install", "nginx", "-y"], check=True)
        else:
            print("[+] Nginx is already installed.")

        # 2. Write the configuration file
        print("[*] Applying Nginx configuration...")
        # We use sudo tee to write to protected system directories
        echo_proc = subprocess.Popen(["echo", nginx_config], stdout=subprocess.PIPE)
        subprocess.run(
            ["sudo", "tee", config_path],
            stdin=echo_proc.stdout,
            capture_output=True,
            check=True,
        )

        echo_proc.stdout.close()  # pyright: ignore[reportOptionalMemberAccess]

        # 3. Handle symbolic links and default config
        if os.path.exists(default_path):
            subprocess.run(["sudo", "rm", default_path], check=True)

        if not os.path.exists(enabled_path):
            subprocess.run(["sudo", "ln", "-s", config_path, enabled_path], check=True)

        # 4. Test Configuration Syntax
        test_config = subprocess.run(
            ["sudo", "nginx", "-t"], capture_output=True, text=True, check=True
        )

        if test_config.returncode != 0:
            print(f"[-] Nginx configuration error: {test_config.stderr}")
            return False

        # 5. Restart Nginx
        print("[*] Restarting Nginx service...")
        subprocess.run(["sudo", "systemctl", "restart", "nginx"], check=True)
        subprocess.run(["sudo", "systemctl", "enable", "nginx"], check=True)

        print("[SUCCESS] Nginx Gateway is active at http://localhost")
        return True

    except subprocess.CalledProcessError as e:
        print(f"[ERROR] A system command failed: {e}")
        return False
    except PermissionError:
        print("[ERROR] Script requires sudo privileges to configure Nginx.")
        return False
    except Exception as e:
        print(f"[ERROR] An unexpected error occurred: {e}")
        return False


if __name__ == "__main__":
    setup_nginx_gateway()
