from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Sum, Avg, Q
from django.utils import timezone
from datetime import timedelta

from repairs.models import RepairOrder
from billing.models import Invoice, Payment
from disputes.models import Dispute
from accounts.models import User
from core.permissions import IsAdminOrManager


class OverviewAnalyticsView(APIView):
    """High-level dashboard stats — Admin/Manager only."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)

        total_repairs = RepairOrder.objects.count()
        repairs_this_month = RepairOrder.objects.filter(created_at__gte=thirty_days_ago).count()
        completed_repairs = RepairOrder.objects.filter(status='completed').count()
        pending_repairs = RepairOrder.objects.filter(status='pending').count()
        disputed_repairs = RepairOrder.objects.filter(status='disputed').count()

        total_revenue = Payment.objects.aggregate(total=Sum('amount'))['total'] or 0
        revenue_this_month = Payment.objects.filter(
            created_at__gte=thirty_days_ago
        ).aggregate(total=Sum('amount'))['total'] or 0

        total_customers = User.objects.filter(role='customer').count()
        total_technicians = User.objects.filter(role='technician').count()

        return Response({
            'repairs': {
                'total': total_repairs,
                'this_month': repairs_this_month,
                'completed': completed_repairs,
                'pending': pending_repairs,
                'disputed': disputed_repairs,
            },
            'revenue': {
                'total': float(total_revenue),
                'this_month': float(revenue_this_month),
            },
            'users': {
                'customers': total_customers,
                'technicians': total_technicians,
            }
        })


class RepairsOverTimeView(APIView):
    """Repairs grouped by day for the last N days."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        days = int(request.query_params.get('days', 30))
        since = timezone.now() - timedelta(days=days)

        repairs = (
            RepairOrder.objects
            .filter(created_at__gte=since)
            .extra(select={'day': "date(created_at)"})
            .values('day')
            .annotate(count=Count('id'))
            .order_by('day')
        )
        return Response(list(repairs))


class TechnicianPerformanceView(APIView):
    """Stats per technician."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        techs = User.objects.filter(role='technician')
        data = []
        for tech in techs:
            repairs = RepairOrder.objects.filter(technician=tech)
            completed = repairs.filter(status='completed').count()
            avg_rating = tech.received_reviews.aggregate(avg=Avg('rating'))['avg']
            data.append({
                'id': tech.id,
                'name': tech.get_full_name() or tech.username,
                'total_assigned': repairs.count(),
                'completed': completed,
                'active': repairs.filter(status__in=['assigned', 'in_progress']).count(),
                'average_rating': round(avg_rating, 2) if avg_rating else None,
            })
        return Response(data)


class DeviceTypeBreakdownView(APIView):
    """Repairs grouped by device type."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        breakdown = (
            RepairOrder.objects
            .values('device_type')
            .annotate(count=Count('id'))
            .order_by('-count')
        )
        return Response(list(breakdown))


class DisputeRateView(APIView):
    """Dispute rate over time."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        total = RepairOrder.objects.count()
        total_disputes = Dispute.objects.count()
        resolved = Dispute.objects.filter(status='resolved').count()
        rate = round((total_disputes / total) * 100, 2) if total else 0

        return Response({
            'total_repairs': total,
            'total_disputes': total_disputes,
            'resolved_disputes': resolved,
            'dispute_rate_percent': rate,
        })


class TrafficView(APIView):
    """New registrations and repair submissions per day."""
    permission_classes = [permissions.IsAuthenticated, IsAdminOrManager]

    def get(self, request):
        days = int(request.query_params.get('days', 30))
        since = timezone.now() - timedelta(days=days)

        new_users = (
            User.objects
            .filter(date_joined__gte=since)
            .extra(select={'day': "date(date_joined)"})
            .values('day')
            .annotate(count=Count('id'))
            .order_by('day')
        )
        new_repairs = (
            RepairOrder.objects
            .filter(created_at__gte=since)
            .extra(select={'day': "date(created_at)"})
            .values('day')
            .annotate(count=Count('id'))
            .order_by('day')
        )
        return Response({
            'new_users': list(new_users),
            'new_repairs': list(new_repairs),
        })
