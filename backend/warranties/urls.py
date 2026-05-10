from django.urls import path
from . import views

urlpatterns = [
    path('', views.WarrantyListCreateView.as_view(), name='warranty-list-create'),
    path('<int:pk>/', views.WarrantyDetailView.as_view(), name='warranty-detail'),
]
