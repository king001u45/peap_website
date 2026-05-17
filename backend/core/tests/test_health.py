import pytest
from django.test import Client

pytestmark = pytest.mark.integration


def test_admin_login_page_loads(db):
    client = Client()
    response = client.get("/admin/login/")
    assert response.status_code == 200


def test_api_schema_is_public(db):
    client = Client()
    response = client.get("/api/schema/")
    assert response.status_code == 200
