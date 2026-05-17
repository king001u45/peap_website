import pytest
from rest_framework import status

from repairs.models import RepairOrder

pytestmark = pytest.mark.integration


class TestRepairOrders:
    def test_customer_can_create_repair(self, api_client, customer, repair_payload):
        api_client.force_authenticate(user=customer)
        response = api_client.post("/api/repairs/", repair_payload, format="json")
        assert response.status_code == status.HTTP_201_CREATED
        assert RepairOrder.objects.filter(customer=customer).count() == 1

    def test_customer_sees_only_own_repairs(self, api_client, customer, repair_payload, db):
        from django.contrib.auth import get_user_model

        User = get_user_model()
        other = User.objects.create_user(
            username="other",
            email="other@example.com",
            password="TestPass123!",
            role=User.Role.CUSTOMER,
        )
        RepairOrder.objects.create(
            customer=other,
            device_type="phone",
            device_brand="Apple",
            device_model="iPhone",
            issue_description="Battery",
        )

        api_client.force_authenticate(user=customer)
        api_client.post("/api/repairs/", repair_payload, format="json")
        response = api_client.get("/api/repairs/")
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get("results", response.data)
        assert len(results) == 1
        assert results[0]["customer"]["id"] == customer.id

    def test_unauthenticated_cannot_create_repair(self, api_client, repair_payload):
        response = api_client.post("/api/repairs/", repair_payload, format="json")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_customer_cannot_delete_non_pending_repair(self, api_client, customer, repair_payload):
        api_client.force_authenticate(user=customer)
        create = api_client.post("/api/repairs/", repair_payload, format="json")
        assert create.status_code == status.HTTP_201_CREATED
        repair = RepairOrder.objects.filter(customer=customer).latest("id")
        repair_id = repair.id
        repair.status = RepairOrder.Status.IN_PROGRESS
        repair.save(update_fields=["status"])

        response = api_client.delete(f"/api/repairs/{repair_id}/")
        assert response.status_code == status.HTTP_400_BAD_REQUEST
