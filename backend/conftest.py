import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


def pytest_collection_modifyitems(config, items):
    """Integration tests always need database access."""
    for item in items:
        if "integration" in item.keywords:
            item.add_marker(pytest.mark.django_db)


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def customer(db):
    user = User.objects.create_user(
        username="customer1",
        email="customer1@example.com",
        password="TestPass123!",
        role=User.Role.CUSTOMER,
    )
    return user


@pytest.fixture
def technician(db):
    user = User.objects.create_user(
        username="tech1",
        email="tech1@example.com",
        password="TestPass123!",
        role=User.Role.TECHNICIAN,
        skills=["phone"],
        is_available=True,
    )
    return user


@pytest.fixture
def manager(db):
    user = User.objects.create_user(
        username="manager1",
        email="manager1@example.com",
        password="TestPass123!",
        role=User.Role.MANAGER,
    )
    return user


@pytest.fixture
def admin_user(db):
    user = User.objects.create_user(
        username="admin1",
        email="admin1@example.com",
        password="TestPass123!",
        role=User.Role.ADMIN,
    )
    return user


def auth_client(api_client, user):
    api_client.force_authenticate(user=user)
    return api_client


@pytest.fixture
def repair_payload():
    return {
        "device_type": "phone",
        "device_brand": "Samsung",
        "device_model": "Galaxy S21",
        "serial_number": "SN123",
        "issue_description": "Screen not responding",
    }


@pytest.fixture
def repair_order(customer, repair_payload):
    from repairs.models import RepairOrder

    return RepairOrder.objects.create(customer=customer, **repair_payload)
