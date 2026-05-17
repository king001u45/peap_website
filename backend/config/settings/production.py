from decouple import UndefinedValueError, config
from django.core.exceptions import ImproperlyConfigured
from .base import *


print("RUNNING IN PRODUCTION")

DEBUG = False

# Require secrets in production — no insecure defaults
try:
    SECRET_KEY = config("SECRET_KEY")
except UndefinedValueError as exc:
    raise ImproperlyConfigured(
        "SECRET_KEY must be set in backend/.env for production."
    ) from exc

ALLOWED_HOSTS = config(
    "ALLOWED_HOSTS", cast=lambda v: [s.strip() for s in v.split(",")]
)

def _require_env(key: str) -> str:
    try:
        return config(key)
    except UndefinedValueError as exc:
        raise ImproperlyConfigured(f"{key} must be set in backend/.env for production.") from exc


DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": _require_env("DB_NAME"),
        "USER": _require_env("DB_USER"),
        "PASSWORD": _require_env("DB_PASSWORD"),
        "HOST": config("DB_HOST", default="db"),
        "PORT": config("DB_PORT", default="5432"),
    }
}

CORS_ALLOWED_ORIGINS = config(
    "CORS_ALLOWED_ORIGINS", cast=lambda v: [s.strip() for s in v.split(",")]
)

# Dev ports (5173, 3000) and any ngrok tunnel URL — avoids editing .env on every new tunnel
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^https?://localhost(:\d+)?$",
    r"^https?://127\.0\.0\.1(:\d+)?$",
    r"^https://[a-z0-9-]+\.ngrok-free\.(app|dev)$",
    r"^https://[a-z0-9-]+\.ngrok\.io$",
]

# ngrok subdomains change each session unless you use a reserved domain
_extra_hosts = [".ngrok.io", ".ngrok-free.app", ".ngrok-free.dev"]
ALLOWED_HOSTS = list(dict.fromkeys([*_extra_hosts, *ALLOWED_HOSTS]))

# Email
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = config("EMAIL_HOST", default="smtp.sendgrid.net")
EMAIL_PORT = config("EMAIL_PORT", default=587, cast=int)
EMAIL_HOST_USER = config("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = config("EMAIL_HOST_PASSWORD", default="")
EMAIL_USE_TLS = True
DEFAULT_FROM_EMAIL = config("DEFAULT_FROM_EMAIL", default="noreply@peap.com")

# Security
# SECURE_SSL_REDIRECT must be False here because Nginx handles SSL termination.
# Django sits behind Nginx and only receives plain HTTP internally.
# Enabling this would cause an infinite redirect loop.
SECURE_SSL_REDIRECT = False

# Instead, trust Nginx's X-Forwarded-Proto header to know the original
# request came in over HTTPS.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
