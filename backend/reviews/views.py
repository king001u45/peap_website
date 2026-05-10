from rest_framework import serializers, generics, permissions, status
from rest_framework.response import Response
from .models import Review
from accounts.serializers import UserSerializer
from repairs.models import RepairOrder
from core.permissions import IsCustomer


class ReviewSerializer(serializers.ModelSerializer):
    customer = UserSerializer(read_only=True)
    technician = UserSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'repair', 'customer', 'technician', 'rating', 'comment', 'created_at']
        read_only_fields = ['customer', 'technician', 'created_at']


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['repair', 'rating', 'comment']

    def validate_repair(self, repair):
        if repair.status != 'completed':
            raise serializers.ValidationError('You can only review completed repairs.')
        if hasattr(repair, 'review'):
            raise serializers.ValidationError('This repair has already been reviewed.')
        return repair


class ReviewListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ReviewCreateSerializer
        return ReviewSerializer

    def get_queryset(self):
        user = self.request.user
        technician_id = self.request.query_params.get('technician_id')
        queryset = Review.objects.select_related('customer', 'technician')
        if technician_id:
            queryset = queryset.filter(technician_id=technician_id)
        elif user.is_customer:
            queryset = queryset.filter(customer=user)
        elif user.is_technician:
            queryset = queryset.filter(technician=user)
        return queryset

    def perform_create(self, serializer):
        repair = serializer.validated_data['repair']
        if repair.customer != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only review your own repairs.')
        serializer.save(customer=self.request.user, technician=repair.technician)


class ReviewDetailView(generics.RetrieveAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Review.objects.all()
