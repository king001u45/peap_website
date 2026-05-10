from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status

from .serializers import ManualAssignSerializer
from .services import manual_assign_technician, auto_assign_technician
from repairs.models import RepairOrder
from accounts.models import User
from core.permissions import IsAdminOrManager


class ManualAssignView(APIView):
    """Admin/Manager: manually assign a technician to a repair."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def post(self, request, repair_pk):
        try:
            repair = RepairOrder.objects.get(pk=repair_pk)
        except RepairOrder.DoesNotExist:
            return Response({'detail': 'Repair not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ManualAssignSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            technician = User.objects.get(pk=serializer.validated_data['technician_id'], role='technician')
        except User.DoesNotExist:
            return Response({'detail': 'Technician not found.'}, status=status.HTTP_404_NOT_FOUND)

        manual_assign_technician(repair, technician, request.user)
        return Response({'detail': f'Repair #{repair.id} assigned to {technician.username}.'})


class ReAutoAssignView(APIView):
    """Admin/Manager: re-trigger auto-assignment on a repair."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def post(self, request, repair_pk):
        try:
            repair = RepairOrder.objects.get(pk=repair_pk)
        except RepairOrder.DoesNotExist:
            return Response({'detail': 'Repair not found.'}, status=status.HTTP_404_NOT_FOUND)

        assignment = auto_assign_technician(repair)
        if assignment:
            return Response({'detail': f'Assigned to {assignment.technician.username}.'})
        return Response({'detail': 'No suitable technician found. Repair remains pending.'}, status=status.HTTP_200_OK)
