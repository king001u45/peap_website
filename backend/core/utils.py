from django.utils import timezone


def log_activity(user, action, description, repair=None):
    """Helper to create an activity log entry from anywhere in the codebase."""
    from activity.models import ActivityLog
    ActivityLog.objects.create(
        user=user,
        action=action,
        description=description,
        repair=repair,
    )


def send_notification(user, title, message, notification_type='in_app', repair=None):
    """Helper to create a notification."""
    from notifications.models import Notification
    Notification.objects.create(
        user=user,
        title=title,
        message=message,
        notification_type=notification_type,
        repair=repair,
    )
