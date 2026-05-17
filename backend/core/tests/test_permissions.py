import pytest
from rest_framework.test import APIRequestFactory

from accounts.models import User
from core.permissions import IsAdminOrManager, IsOwnerOrStaff, IsStaffMember
from repairs.models import RepairOrder

pytestmark = pytest.mark.django_db


class TestPermissionClasses:
    def test_is_staff_member_allows_technician(self, technician):
        factory = APIRequestFactory()
        request = factory.get("/")
        request.user = technician
        assert IsStaffMember().has_permission(request, None) is True

    def test_is_staff_member_denies_customer(self, customer):
        factory = APIRequestFactory()
        request = factory.get("/")
        request.user = customer
        assert IsStaffMember().has_permission(request, None) is False

    def test_is_admin_or_manager_denies_technician(self, technician):
        factory = APIRequestFactory()
        request = factory.get("/")
        request.user = technician
        assert IsAdminOrManager().has_permission(request, None) is False

    def test_is_owner_or_staff_allows_customer_on_own_repair(self, customer):
        repair = RepairOrder.objects.create(
            customer=customer,
            device_type="phone",
            device_brand="X",
            device_model="Y",
            issue_description="Z",
        )
        factory = APIRequestFactory()
        request = factory.get("/")
        request.user = customer
        assert IsOwnerOrStaff().has_object_permission(request, None, repair) is True

    def test_is_owner_or_staff_denies_other_customer(self, customer, db):
        other = User.objects.create_user(
            username="cust2",
            email="cust2@example.com",
            password="TestPass123!",
            role=User.Role.CUSTOMER,
        )
        repair = RepairOrder.objects.create(
            customer=other,
            device_type="phone",
            device_brand="X",
            device_model="Y",
            issue_description="Z",
        )
        factory = APIRequestFactory()
        request = factory.get("/")
        request.user = customer
        assert IsOwnerOrStaff().has_object_permission(request, None, repair) is False
