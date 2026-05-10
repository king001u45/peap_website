from django.urls import path
from . import views

urlpatterns = [
    path('', views.RepairOrderListCreateView.as_view(), name='repair-list-create'),
    path('<int:pk>/', views.RepairOrderDetailView.as_view(), name='repair-detail'),
    path('<int:pk>/status/', views.RepairStatusUpdateView.as_view(), name='repair-status-update'),
    path('<int:pk>/cost/', views.RepairCostUpdateView.as_view(), name='repair-cost-update'),
    path('<int:pk>/files/', views.RepairFileUploadView.as_view(), name='repair-file-upload'),
    path('my/', views.CustomerRepairListView.as_view(), name='my-repairs'),
]
