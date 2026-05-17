import pytest

from accounts.models import User
from assignments.services import auto_assign_technician, get_technician_score
from repairs.models import RepairOrder

pytestmark = pytest.mark.django_db


class TestAutoAssignment:
    def test_assigns_technician_with_matching_skill(self, customer, technician):
        repair = RepairOrder.objects.create(
            customer=customer,
            device_type="phone",
            device_brand="Samsung",
            device_model="S21",
            issue_description="Broken screen",
        )
        assignment = auto_assign_technician(repair)
        repair.refresh_from_db()
        assert assignment is not None
        assert repair.technician == technician
        assert repair.status == RepairOrder.Status.ASSIGNED

    def test_returns_none_when_no_matching_skill(self, customer, db):
        User.objects.create_user(
            username="laptoponly",
            email="laptoponly@example.com",
            password="TestPass123!",
            role=User.Role.TECHNICIAN,
            skills=["laptop"],
            is_available=True,
        )
        repair = RepairOrder.objects.create(
            customer=customer,
            device_type="phone",
            device_brand="Samsung",
            device_model="S21",
            issue_description="Broken screen",
        )
        assert auto_assign_technician(repair) is None

    def test_technician_score_requires_skill_match(self, customer, technician):
        repair = RepairOrder.objects.create(
            customer=customer,
            device_type="phone",
            device_brand="Samsung",
            device_model="S21",
            issue_description="Issue",
        )
        score, skill = get_technician_score(technician, repair)
        assert skill == 1.0
        assert score > 0
