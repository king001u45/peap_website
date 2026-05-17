import pytest
from rest_framework import status

from billing.models import Invoice, Payment
from repairs.models import RepairOrder

pytestmark = pytest.mark.integration


class TestInvoices:
    def test_customer_lists_own_invoices(self, api_client, customer, repair_order):
        Invoice.objects.create(
            repair=repair_order,
            customer=customer,
            amount_due=50000,
        )
        api_client.force_authenticate(user=customer)
        response = api_client.get("/api/billing/invoices/")
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get("results", response.data)
        assert len(results) >= 1

    def test_customer_does_not_see_other_invoices(self, api_client, customer, db):
        from django.contrib.auth import get_user_model

        User = get_user_model()
        other = User.objects.create_user(
            username="othercust",
            email="othercust@example.com",
            password="TestPass123!",
            role=User.Role.CUSTOMER,
        )
        other_repair = RepairOrder.objects.create(
            customer=other,
            device_type="phone",
            device_brand="Apple",
            device_model="iPhone",
            issue_description="Battery",
        )
        Invoice.objects.create(repair=other_repair, customer=other, amount_due=50000)

        api_client.force_authenticate(user=customer)
        response = api_client.get("/api/billing/invoices/")
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get("results", response.data)
        assert len(results) == 0

    def test_manager_can_create_invoice(self, api_client, manager, repair_order):
        api_client.force_authenticate(user=manager)
        response = api_client.post(
            "/api/billing/invoices/",
            {
                "repair": repair_order.id,
                "amount_due": "120000.00",
                "payment_method": "on_pickup",
            },
            format="json",
        )
        assert response.status_code == status.HTTP_201_CREATED
        assert Invoice.objects.filter(repair=repair_order).exists()

    def test_record_payment_updates_status(self, api_client, manager, repair_order):
        invoice = Invoice.objects.create(
            repair=repair_order,
            customer=repair_order.customer,
            amount_due=100000,
        )
        api_client.force_authenticate(user=manager)
        response = api_client.post(
            f"/api/billing/invoices/{invoice.id}/payments/",
            {"amount": "100000.00", "payment_method": "cash"},
            format="json",
        )
        assert response.status_code == status.HTTP_201_CREATED
        invoice.refresh_from_db()
        assert invoice.payment_status == Invoice.PaymentStatus.PAID
        assert Payment.objects.filter(invoice=invoice).count() == 1
