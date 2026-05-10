import os

# Load settings based on DJANGO_SETTINGS_MODULE.
# If not set, default to development so local dev works out of the box.
settings_module = os.environ.get(
    "DJANGO_SETTINGS_MODULE", "config.settings.development"
)

if settings_module == "config.settings.production":
    from .production import *
else:
    from .development import *
