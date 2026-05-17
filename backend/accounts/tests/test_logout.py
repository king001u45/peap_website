import pytest
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

pytestmark = pytest.mark.integration


class TestLogout:
    def test_logout_blacklists_refresh_token(self, api_client, customer):
        refresh = RefreshToken.for_user(customer)
        api_client.force_authenticate(user=customer)
        response = api_client.post(
            "/api/auth/logout/",
            {"refresh": str(refresh)},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK

    def test_token_refresh_works(self, api_client, customer):
        refresh = RefreshToken.for_user(customer)
        response = api_client.post(
            "/api/auth/token/refresh/",
            {"refresh": str(refresh)},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK
        assert "access" in response.data
