from rest_framework import serializers
from .models import Assignment
from accounts.serializers import UserSerializer


class AssignmentSerializer(serializers.ModelSerializer):
    technician = UserSerializer(read_only=True)
    assigned_by = UserSerializer(read_only=True)

    class Meta:
        model = Assignment
        fields = ['id', 'repair', 'technician', 'assigned_by', 'is_auto', 'score', 'created_at']


class ManualAssignSerializer(serializers.Serializer):
    technician_id = serializers.IntegerField()
