"""
Settings for automated CI (GitHub Actions). Uses PostgreSQL — same engine as production.
Never use this module on a live server.
"""
import os

from .base import *  # noqa: F403

DEBUG = False

SECRET_KEY = os.environ.get("SECRET_KEY", "ci-only-insecure-key-do-not-use-in-production")

ALLOWED_HOSTS = ["testserver", "localhost", "127.0.0.1"]

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("POSTGRES_DB", "peap_test"),
        "USER": os.environ.get("POSTGRES_USER", "postgres"),
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD", "postgres"),
        "HOST": os.environ.get("POSTGRES_HOST", "localhost"),
        "PORT": os.environ.get("POSTGRES_PORT", "5432"),
    }
}

CORS_ALLOW_ALL_ORIGINS = True

EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"

# Faster test runs; not for production
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]

GOOGLE_OAUTH_CLIENT_ID = os.environ.get("GOOGLE_OAUTH_CLIENT_ID", "")

MEDIA_ROOT = BASE_DIR / "test_media"  # noqa: F405

# Run Django-Q tasks inline during tests
Q_CLUSTER = {
    **Q_CLUSTER,  # noqa: F405
    "sync": True,
}
