from django.apps import AppConfig


class CoreConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "core"

    def ready(self):
        """Register the daily exchange rate fetch schedule with Django-Q."""
        try:
            from django_q.models import Schedule
            from django_q.tasks import schedule as q_schedule

            if not Schedule.objects.filter(name='Fetch Exchange Rate Daily').exists():
                q_schedule(
                    'core.tasks.fetch_exchange_rate',
                    name='Fetch Exchange Rate Daily',
                    schedule_type=Schedule.DAILY,
                    repeats=-1,
                )
        except Exception:
            # Tables may not exist yet during first migrate — safe to ignore
            pass
