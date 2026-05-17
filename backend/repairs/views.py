from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.utils import timezone

from .models import RepairOrder, RepairFile, StatusHistory
from .serializers import (
    RepairOrderSerializer, RepairOrderCreateSerializer,
    RepairFileSerializer, RepairStatusUpdateSerializer,
    RepairCostUpdateSerializer, StatusHistorySerializer
)
from core.permissions import IsAdminOrManager, IsStaffMember, IsOwnerOrStaff
from core.utils import log_activity, send_notification


class RepairOrderListCreateView(generics.ListCreateAPIView):
    """
    GET: Customers see their own. Staff sees all (filterable).
    POST: Customers create repair orders.
    """

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return RepairOrderCreateSerializer
        return RepairOrderSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = RepairOrder.objects.select_related('customer', 'technician').prefetch_related('files', 'status_history')

        if user.is_customer:
            queryset = queryset.filter(customer=user)
        elif user.is_technician:
            queryset = queryset.filter(technician=user)

        # Filters
        status_filter = self.request.query_params.get('status')
        device_type = self.request.query_params.get('device_type')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if device_type:
            queryset = queryset.filter(device_type=device_type)

        return queryset.order_by('-created_at')

    def perform_create(self, serializer):
        repair = serializer.save(customer=self.request.user)
        log_activity(self.request.user, 'repair_created', f'Repair order #{repair.id} created', repair=repair)

        # Auto-assign
        from assignments.services import auto_assign_technician
        auto_assign_technician(repair)


class RepairOrderDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrStaff]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            if self.request.user.is_customer:
                return RepairOrderCreateSerializer  # customers can only edit their original submission fields
        return RepairOrderSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_customer:
            return RepairOrder.objects.filter(customer=user)
        return RepairOrder.objects.all()

    def perform_update(self, serializer):
        serializer.save()

    def perform_destroy(self, instance):
        if instance.status not in [RepairOrder.Status.PENDING]:
            from rest_framework.exceptions import ValidationError
            raise ValidationError('Only pending repairs can be cancelled/deleted.')
        instance.delete()


class RepairStatusUpdateView(APIView):
    """Staff only: change the status of a repair."""
    permission_classes = [permissions.IsAuthenticated, IsStaffMember]

    def post(self, request, pk):
        try:
            repair = RepairOrder.objects.get(pk=pk)
        except RepairOrder.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Technicians can only update repairs assigned to them
        if request.user.is_technician and repair.technician != request.user:
            return Response({'detail': 'You are not assigned to this repair.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = RepairStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        old_status = repair.status
        new_status = serializer.validated_data['status']
        note = serializer.validated_data.get('note', '')

        StatusHistory.objects.create(
            repair=repair,
            changed_by=request.user,
            old_status=old_status,
            new_status=new_status,
            note=note
        )

        repair.status = new_status
        if new_status == RepairOrder.Status.COMPLETED:
            repair.completed_at = timezone.now()
        repair.save()

        log_activity(request.user, 'status_changed',
                     f'Repair #{repair.id} status changed: {old_status} → {new_status}', repair=repair)

        send_notification(
            repair.customer,
            'Repair Status Updated',
            f'Your repair #{repair.id} is now {new_status}.',
            repair=repair
        )

        return Response(RepairOrderSerializer(repair).data)


class RepairCostUpdateView(APIView):
    """Admin/Manager/Technician: update repair costs."""
    permission_classes = [permissions.IsAuthenticated, IsStaffMember]

    def patch(self, request, pk):
        try:
            repair = RepairOrder.objects.get(pk=pk)
        except RepairOrder.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = RepairCostUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        for field, value in serializer.validated_data.items():
            setattr(repair, field, value)
        repair.save()

        return Response(RepairOrderSerializer(repair).data)


class RepairFileUploadView(APIView):
    """Upload a file (photo, doc) to a repair order."""
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        try:
            repair = RepairOrder.objects.get(pk=pk)
        except RepairOrder.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Only customer (owner) or assigned tech/staff can upload
        user = request.user
        if user.is_customer and repair.customer != user:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = RepairFileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        repair_file = serializer.save(repair=repair, uploaded_by=request.user)

        log_activity(request.user, 'file_uploaded',
                     f'File uploaded to Repair #{repair.id}', repair=repair)

        return Response(
            RepairFileSerializer(repair_file, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )


class CustomerRepairListView(generics.ListAPIView):
    """Customer: get all my repairs."""
    serializer_class = RepairOrderSerializer

    def get_queryset(self):
        return RepairOrder.objects.filter(customer=self.request.user).order_by('-created_at')
