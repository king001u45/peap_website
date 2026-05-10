from django.urls import path
from . import views

urlpatterns = [
    path('overview/', views.OverviewAnalyticsView.as_view(), name='analytics-overview'),
    path('repairs-over-time/', views.RepairsOverTimeView.as_view(), name='analytics-repairs-time'),
    path('technician-performance/', views.TechnicianPerformanceView.as_view(), name='analytics-tech-performance'),
    path('device-breakdown/', views.DeviceTypeBreakdownView.as_view(), name='analytics-device-breakdown'),
    path('dispute-rate/', views.DisputeRateView.as_view(), name='analytics-dispute-rate'),
    path('traffic/', views.TrafficView.as_view(), name='analytics-traffic'),
]
