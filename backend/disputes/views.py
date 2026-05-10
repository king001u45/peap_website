from rest_framework import serializers, generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone

from .models import Dispute, DisputeMessage
from accounts.serializers import UserSerializer
from core.permissions import IsAdminOrManager
from core.utils import log_activity


class DisputeMessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)

    class Meta:
        model = DisputeMessage
        fields = ['id', 'sender', 'message', 'created_at']


class DisputeSerializer(serializers.ModelSerializer):
    opened_by = UserSerializer(read_only=True)
    resolved_by = UserSerializer(read_only=True)
    messages = DisputeMessageSerializer(many=True, read_only=True)

    class Meta:
        model = Dispute
        fields = '__all__'
        read_only_fields = ['opened_by', 'resolved_by', 'status', 'resolved_at', 'created_at']


class DisputeCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dispute
        fields = ['repair', 'reason']


class DisputeListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return DisputeCreateSerializer
        return DisputeSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_customer:
            queryset = Dispute.objects.filter(repair__customer=user)
        elif user.is_technician:
            queryset = Dispute.objects.filter(repair__technician=user)
        else:
            queryset = Dispute.objects.all()

        repair_id = self.request.query_params.get('repair')
        if repair_id:
            queryset = queryset.filter(repair_id=repair_id)
        return queryset

    def perform_create(self, serializer):
        repair = serializer.validated_data['repair']
        user = self.request.user
        if user.is_customer and repair.customer != user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only open a dispute on your own repairs.')
        dispute = serializer.save(opened_by=user)
        repair.status = 'disputed'
        repair.save()
        log_activity(user, 'dispute_event',
                     f'Dispute #{dispute.id} opened on Repair #{repair.id}', repair=repair)


class DisputeDetailView(generics.RetrieveAPIView):
    serializer_class = DisputeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_customer:
            return Dispute.objects.filter(repair__customer=user)
        return Dispute.objects.all()


class DisputeResolveView(APIView):
    """Admin/Manager: resolve a dispute."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def post(self, request, pk):
        try:
            dispute = Dispute.objects.get(pk=pk)
        except Dispute.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        resolution_note = request.data.get('resolution_note', '')
        dispute.status = Dispute.Status.RESOLVED
        dispute.resolved_by = request.user
        dispute.resolution_note = resolution_note
        dispute.resolved_at = timezone.now()
        dispute.save()

        log_activity(request.user, 'dispute_event',
                     f'Dispute #{dispute.id} resolved', repair=dispute.repair)

        return Response(DisputeSerializer(dispute).data)


class DisputeMessageView(generics.CreateAPIView):
    """Add a message to a dispute thread."""
    serializer_class = DisputeMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        dispute = Dispute.objects.get(pk=self.kwargs['pk'])
        serializer.save(dispute=dispute, sender=self.request.user)
