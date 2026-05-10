from django.urls import path
from . import views

urlpatterns = [
    path('repairs/<int:repair_pk>/assign/', views.ManualAssignView.as_view(), name='manual-assign'),
    path('repairs/<int:repair_pk>/auto-assign/', views.ReAutoAssignView.as_view(), name='auto-assign'),
]
