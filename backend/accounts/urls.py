from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('google/', views.GoogleAuthView.as_view(), name='google-auth'),
    path('login/2fa/', views.LoginWith2FAView.as_view(), name='login-2fa'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),

    # Profile
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('profile/change-password/', views.ChangePasswordView.as_view(), name='change-password'),

    # Password Reset
    path('password-reset/', views.PasswordResetRequestView.as_view(), name='password-reset'),
    path('password-reset/confirm/<uidb64>/<token>/', views.PasswordResetConfirmView.as_view(), name='password-reset-confirm'),

    # 2FA
    path('2fa/setup/', views.Setup2FAView.as_view(), name='2fa-setup'),
    path('2fa/verify/', views.Verify2FAView.as_view(), name='2fa-verify'),
    path('2fa/disable/', views.Disable2FAView.as_view(), name='2fa-disable'),

    # User management (Admin/Manager)
    path('users/', views.UserListView.as_view(), name='user-list'),
    path('technicians/', views.TechnicianListView.as_view(), name='technician-list'),
    path('technicians/create/', views.TechnicianCreateView.as_view(), name='technician-create'),
]
