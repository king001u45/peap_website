import pytest
from rest_framework import status

from notifications.models import Notification

pytestmark = pytest.mark.integration


class TestNotifications:
    def test_user_lists_own_notifications(self, api_client, customer):
        Notification.objects.create(
            user=customer,
            title="Repair update",
            message="Your repair is in progress.",
        )
        api_client.force_authenticate(user=customer)
        response = api_client.get("/api/notifications/")
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get("results", response.data)
        assert len(results) == 1

    def test_mark_notification_read(self, api_client, customer):
        notif = Notification.objects.create(
            user=customer,
            title="Test",
            message="Hello",
        )
        api_client.force_authenticate(user=customer)
        response = api_client.post(f"/api/notifications/{notif.id}/read/")
        assert response.status_code == status.HTTP_200_OK
        notif.refresh_from_db()
        assert notif.is_read is True

    def test_mark_all_read(self, api_client, customer):
        Notification.objects.create(user=customer, title="A", message="1")
        Notification.objects.create(user=customer, title="B", message="2")
        api_client.force_authenticate(user=customer)
        response = api_client.post("/api/notifications/read-all/")
        assert response.status_code == status.HTTP_200_OK
        assert Notification.objects.filter(user=customer, is_read=False).count() == 0
