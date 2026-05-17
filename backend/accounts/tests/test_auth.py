import pytest
from django.contrib.auth import get_user_model
from rest_framework import status

User = get_user_model()

pytestmark = pytest.mark.integration


@pytest.fixture
def register_payload():
    return {
        "username": "newuser",
        "email": "newuser@example.com",
        "password": "SecurePass123!",
        "password2": "SecurePass123!",
        "first_name": "New",
        "last_name": "User",
        "phone": "+256700000000",
        "address": "Kampala",
    }


class TestRegistration:
    def test_register_returns_tokens(self, api_client, register_payload):
        response = api_client.post("/api/auth/register/", register_payload, format="json")
        assert response.status_code == status.HTTP_201_CREATED
        assert "access" in response.data
        assert "refresh" in response.data
        assert response.data["user"]["role"] == User.Role.CUSTOMER

    def test_register_rejects_mismatched_passwords(self, api_client, register_payload):
        register_payload["password2"] = "DifferentPass123!"
        response = api_client.post("/api/auth/register/", register_payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_rejects_duplicate_email(self, api_client, customer, register_payload):
        register_payload["email"] = customer.email
        response = api_client.post("/api/auth/register/", register_payload, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST


class TestLogin:
    def test_login_success(self, api_client, customer):
        response = api_client.post(
            "/api/auth/login/",
            {"username": customer.username, "password": "TestPass123!"},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.data

    def test_login_invalid_credentials(self, api_client, customer):
        response = api_client.post(
            "/api/auth/login/",
            {"username": customer.username, "password": "wrong"},
            format="json",
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


class TestProfile:
    def test_profile_requires_auth(self, api_client):
        response = api_client.get("/api/auth/profile/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_profile_returns_current_user(self, api_client, customer):
        api_client.force_authenticate(user=customer)
        response = api_client.get("/api/auth/profile/")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["username"] == customer.username


class TestTechnicianManagement:
    def test_customer_cannot_list_technicians(self, api_client, customer):
        api_client.force_authenticate(user=customer)
        response = api_client.get("/api/auth/technicians/")
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_manager_can_list_technicians(self, api_client, manager, technician):
        api_client.force_authenticate(user=manager)
        response = api_client.get("/api/auth/technicians/")
        assert response.status_code == status.HTTP_200_OK
        usernames = [u["username"] for u in response.data.get("results", response.data)]
        assert technician.username in usernames
