from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.core.mail import send_mail
from django.conf import settings
import pyotp
import qrcode
import io
import base64

from .models import User
from .serializers import (
    RegisterSerializer, UserSerializer, TechnicianCreateSerializer,
    ChangePasswordSerializer, PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer, TOTPVerifySerializer, ProfileUpdateSerializer
)
from .google_auth import GoogleAuthError, verify_google_id_token, user_from_google_claims
from core.permissions import IsAdminOrManager, IsAdmin


def _auth_response(user, request):
    refresh = RefreshToken.for_user(user)
    return Response({
        'user': UserSerializer(user, context={'request': request}).data,
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    })


class RegisterView(generics.CreateAPIView):
    """Register a new customer account."""
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user, context={'request': request}).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)


class GoogleAuthView(APIView):
    """Sign in or register with a Google ID token from the frontend."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        id_token_raw = request.data.get('id_token') or request.data.get('credential')
        if not id_token_raw:
            return Response({'detail': 'Google id_token is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            claims = verify_google_id_token(id_token_raw)
            user = user_from_google_claims(claims)
        except GoogleAuthError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        if user.is_2fa_enabled:
            return Response({'requires_2fa': True, 'user_id': user.id}, status=status.HTTP_200_OK)

        from core.utils import log_activity
        log_activity(user, 'login', f'{user.username} logged in via Google')

        return _auth_response(user, request)


class LoginView(APIView):
    """Login and receive JWT tokens. If 2FA is enabled, returns requires_2fa flag."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        from django.contrib.auth import authenticate
        user = authenticate(username=username, password=password)

        if not user:
            return Response({'detail': 'Invalid credentials.'}, status=status.HTTP_401_UNAUTHORIZED)

        if user.is_2fa_enabled:
            # Don't issue tokens yet — require TOTP
            return Response({'requires_2fa': True, 'user_id': user.id}, status=status.HTTP_200_OK)

        from core.utils import log_activity
        log_activity(user, 'login', f'{user.username} logged in')

        return _auth_response(user, request)


class LoginWith2FAView(APIView):
    """Complete login when 2FA is enabled — validate TOTP then issue tokens."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        user_id = request.data.get('user_id')
        token = request.data.get('token')

        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'detail': 'Invalid request.'}, status=status.HTTP_400_BAD_REQUEST)

        if not user.is_2fa_enabled or not user.totp_secret:
            return Response({'detail': '2FA not enabled for this account.'}, status=status.HTTP_400_BAD_REQUEST)

        totp = pyotp.TOTP(user.totp_secret)
        if not totp.verify(token):
            return Response({'detail': 'Invalid 2FA token.'}, status=status.HTTP_401_UNAUTHORIZED)

        from core.utils import log_activity
        log_activity(user, 'login', f'{user.username} logged in via 2FA')

        return _auth_response(user, request)


class LogoutView(APIView):
    """Blacklist the refresh token."""

    def post(self, request):
        try:
            refresh_token = request.data['refresh']
            token = RefreshToken(refresh_token)
            token.blacklist()
            from core.utils import log_activity
            log_activity(request.user, 'logout', f'{request.user.username} logged out')
            return Response({'detail': 'Logged out successfully.'})
        except Exception:
            return Response({'detail': 'Invalid token.'}, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(generics.RetrieveUpdateAPIView):
    """Get or update the authenticated user's profile."""
    serializer_class = ProfileUpdateSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_object(self):
        return self.request.user

    def retrieve(self, request, *args, **kwargs):
        return Response(UserSerializer(request.user, context={'request': request}).data)

    def update(self, request, *args, **kwargs):
        response = super().update(request, *args, **kwargs)
        if response.status_code == 200:
            return Response(UserSerializer(self.get_object(), context={'request': request}).data)
        return response


class ChangePasswordView(APIView):
    """Change authenticated user's password."""

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        if not request.user.check_password(serializer.validated_data['old_password']):
            return Response({'detail': 'Old password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)

        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({'detail': 'Password changed successfully.'})


class PasswordResetRequestView(APIView):
    """Send password reset email."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            user = User.objects.get(email=serializer.validated_data['email'])
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_link = f"{request.scheme}://{request.get_host()}/reset-password/{uid}/{token}/"
            send_mail(
                'PEAP Password Reset',
                f'Click the link to reset your password: {reset_link}',
                settings.DEFAULT_FROM_EMAIL if hasattr(settings, 'DEFAULT_FROM_EMAIL') else 'noreply@peap.com',
                [user.email],
            )
        except User.DoesNotExist:
            pass  # Don't reveal if email exists

        return Response({'detail': 'If that email exists, a reset link has been sent.'})


class PasswordResetConfirmView(APIView):
    """Confirm and apply password reset."""
    permission_classes = [permissions.AllowAny]

    def post(self, request, uidb64, token):
        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except Exception:
            return Response({'detail': 'Invalid reset link.'}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({'detail': 'Reset link is invalid or expired.'}, status=status.HTTP_400_BAD_REQUEST)

        from .serializers import PasswordResetConfirmSerializer
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'detail': 'Password reset successfully.'})


class Setup2FAView(APIView):
    """Generate TOTP secret and QR code for the user."""

    def get(self, request):
        user = request.user
        if not user.totp_secret:
            user.totp_secret = pyotp.random_base32()
            user.save()

        totp = pyotp.TOTP(user.totp_secret)
        uri = totp.provisioning_uri(name=user.email, issuer_name='PEAP Technologies')

        img = qrcode.make(uri)
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        qr_b64 = base64.b64encode(buffer.getvalue()).decode()

        return Response({'qr_code': f'data:image/png;base64,{qr_b64}', 'secret': user.totp_secret})


class Verify2FAView(APIView):
    """Verify TOTP token and enable 2FA on success."""

    def post(self, request):
        serializer = TOTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = request.user
        if not user.totp_secret:
            return Response({'detail': 'Setup 2FA first.'}, status=status.HTTP_400_BAD_REQUEST)

        totp = pyotp.TOTP(user.totp_secret)
        if not totp.verify(serializer.validated_data['token']):
            return Response({'detail': 'Invalid token.'}, status=status.HTTP_401_UNAUTHORIZED)

        user.is_2fa_enabled = True
        user.save()
        return Response({'detail': '2FA enabled successfully.'})


class Disable2FAView(APIView):
    """Disable 2FA for the authenticated user."""

    def post(self, request):
        serializer = TOTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = request.user
        totp = pyotp.TOTP(user.totp_secret)
        if not totp.verify(serializer.validated_data['token']):
            return Response({'detail': 'Invalid token.'}, status=status.HTTP_401_UNAUTHORIZED)

        user.is_2fa_enabled = False
        user.totp_secret = ''
        user.save()
        return Response({'detail': '2FA disabled.'})


class TechnicianCreateView(generics.CreateAPIView):
    """Admin/Manager only: create a technician account."""
    serializer_class = TechnicianCreateSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]


class UserListView(generics.ListAPIView):
    """Admin only: list all users, filter by role."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get_queryset(self):
        queryset = User.objects.all()
        role = self.request.query_params.get('role')
        if role:
            queryset = queryset.filter(role=role)
        return queryset


class TechnicianListView(generics.ListAPIView):
    """Admin/Manager: list all technicians."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def get_queryset(self):
        return User.objects.filter(role=User.Role.TECHNICIAN).order_by('username')
