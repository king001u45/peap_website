from rest_framework import serializers, generics, permissions
from .models import Warranty
from core.permissions import IsAdminOrManager


class WarrantySerializer(serializers.ModelSerializer):
    class Meta:
        model = Warranty
        fields = '__all__'
        read_only_fields = ['customer', 'created_at']


class WarrantyListCreateView(generics.ListCreateAPIView):
    serializer_class = WarrantySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_customer:
            return Warranty.objects.filter(customer=user)
        return Warranty.objects.all()

    def perform_create(self, serializer):
        # Staff creating warranty for a customer
        repair = serializer.validated_data.get('repair')
        customer = repair.customer if repair else self.request.user
        serializer.save(customer=customer)


class WarrantyDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = WarrantySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_customer:
            return Warranty.objects.filter(customer=user)
        return Warranty.objects.all()
