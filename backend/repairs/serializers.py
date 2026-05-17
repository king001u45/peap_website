from rest_framework import serializers
from .models import RepairOrder, RepairFile, StatusHistory
from accounts.serializers import UserSerializer
from core.media_urls import build_media_url


class RepairFileSerializer(serializers.ModelSerializer):
    uploaded_by = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = RepairFile
        fields = ['id', 'file', 'file_type', 'description', 'uploaded_by', 'created_at']
        read_only_fields = ['uploaded_by', 'created_at']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['file'] = build_media_url(instance.file, self.context.get('request'))
        return data


class StatusHistorySerializer(serializers.ModelSerializer):
    changed_by = UserSerializer(read_only=True)

    class Meta:
        model = StatusHistory
        fields = ['id', 'old_status', 'new_status', 'note', 'changed_by', 'created_at']


class RepairOrderSerializer(serializers.ModelSerializer):
    customer = UserSerializer(read_only=True)
    technician = UserSerializer(read_only=True)
    files = RepairFileSerializer(many=True, read_only=True)
    status_history = StatusHistorySerializer(many=True, read_only=True)

    class Meta:
        model = RepairOrder
        fields = [
            'id', 'customer', 'technician',
            'device_type', 'device_brand', 'device_model', 'serial_number',
            'issue_description', 'status',
            'estimated_cost', 'final_cost',
            'estimated_completion', 'completed_at',
            'notes', 'files', 'status_history',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['customer', 'technician', 'status', 'created_at', 'updated_at']


class RepairOrderCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepairOrder
        fields = [
            'device_type', 'device_brand', 'device_model',
            'serial_number', 'issue_description', 'estimated_completion'
        ]


class RepairStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=RepairOrder.Status.choices)
    note = serializers.CharField(required=False, allow_blank=True)


class RepairCostUpdateSerializer(serializers.Serializer):
    estimated_cost = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    final_cost = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
