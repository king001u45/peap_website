from rest_framework import serializers, generics, permissions
from .models import ActivityLog
from accounts.serializers import UserSerializer
from core.permissions import IsAdminOrManager


class ActivityLogSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'repair', 'action', 'description', 'created_at']


class ActivityLogListView(generics.ListAPIView):
    """Admin/Manager: full audit log. Others: their own activity."""
    serializer_class = ActivityLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = ActivityLog.objects.select_related('user').order_by('-created_at')

        if not user.role in ['admin', 'manager']:
            queryset = queryset.filter(user=user)

        action = self.request.query_params.get('action')
        if action:
            queryset = queryset.filter(action=action)

        return queryset
