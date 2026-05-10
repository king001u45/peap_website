from django.urls import path
from . import views

urlpatterns = [
    path('', views.DisputeListCreateView.as_view(), name='dispute-list-create'),
    path('<int:pk>/', views.DisputeDetailView.as_view(), name='dispute-detail'),
    path('<int:pk>/resolve/', views.DisputeResolveView.as_view(), name='dispute-resolve'),
    path('<int:pk>/messages/', views.DisputeMessageView.as_view(), name='dispute-messages'),
]
