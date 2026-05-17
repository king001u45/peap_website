"""Verify Google ID tokens and resolve/create local users."""

from django.conf import settings
from django.contrib.auth import get_user_model
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

User = get_user_model()


class GoogleAuthError(Exception):
    pass


def verify_google_id_token(raw_token: str) -> dict:
    client_id = getattr(settings, 'GOOGLE_OAUTH_CLIENT_ID', None) or ''
    if not client_id:
        raise GoogleAuthError('Google sign-in is not configured on the server.')

    try:
        return id_token.verify_oauth2_token(
            raw_token,
            google_requests.Request(),
            client_id,
        )
    except ValueError as exc:
        raise GoogleAuthError('Invalid Google token.') from exc


def _unique_username(base: str) -> str:
    base = (base or 'user').lower().replace('@', '_').replace('.', '_')[:30]
    candidate = base
    n = 1
    while User.objects.filter(username__iexact=candidate).exists():
        candidate = f'{base}{n}'
        n += 1
    return candidate


def user_from_google_claims(claims: dict) -> User:
    google_id = claims['sub']
    email = (claims.get('email') or '').lower().strip()
    if not email:
        raise GoogleAuthError('Google account has no email address.')

    first_name = claims.get('given_name', '')
    last_name = claims.get('family_name', '')

    user = User.objects.filter(google_id=google_id).first()
    if user:
        return user

    user = User.objects.filter(email__iexact=email).first()
    if user:
        if user.google_id and user.google_id != google_id:
            raise GoogleAuthError('This email is linked to a different Google account.')
        user.google_id = google_id
        if not user.first_name and first_name:
            user.first_name = first_name
        if not user.last_name and last_name:
            user.last_name = last_name
        user.save()
        return user

    user = User(
        username=_unique_username(email.split('@')[0]),
        email=email,
        first_name=first_name,
        last_name=last_name,
        google_id=google_id,
        role=User.Role.CUSTOMER,
    )
    user.set_unusable_password()
    user.save()
    return user
