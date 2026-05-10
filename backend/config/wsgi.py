import os
from django.core.wsgi import get_wsgi_application

# Default to production — Docker overrides this via environment variable.
# For local dev, set DJANGO_SETTINGS_MODULE=config.settings.development in your .env
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.production")

application = get_wsgi_application()
