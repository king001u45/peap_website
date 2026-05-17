import pytest
from rest_framework import status

from repairs.models import RepairOrder, StatusHistory

pytestmark = pytest.mark.integration


class TestRepairStatusUpdates:
    def test_technician_updates_assigned_repair(self, api_client, customer, technician, repair_payload):
        repair = RepairOrder.objects.create(
            customer=customer,
            technician=technician,
            device_type="phone",
            device_brand="Samsung",
            device_model="S21",
            issue_description="Screen issue",
            status=RepairOrder.Status.ASSIGNED,
        )
        api_client.force_authenticate(user=technician)
        response = api_client.post(
            f"/api/repairs/{repair.id}/status/",
            {"status": "in_progress", "note": "Started work"},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK
        repair.refresh_from_db()
        assert repair.status == RepairOrder.Status.IN_PROGRESS
        assert StatusHistory.objects.filter(repair=repair).exists()

    def test_technician_cannot_update_unassigned_repair(self, api_client, customer, technician, repair_order):
        api_client.force_authenticate(user=technician)
        response = api_client.post(
            f"/api/repairs/{repair_order.id}/status/",
            {"status": "in_progress"},
            format="json",
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
