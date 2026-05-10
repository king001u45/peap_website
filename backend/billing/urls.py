from django.urls import path
from . import views

urlpatterns = [
    path('invoices/', views.InvoiceListCreateView.as_view(), name='invoice-list-create'),
    path('invoices/<int:pk>/', views.InvoiceDetailView.as_view(), name='invoice-detail'),
    path('invoices/<int:invoice_pk>/payments/', views.RecordPaymentView.as_view(), name='record-payment'),
    path('invoices/<int:invoice_pk>/pdf/', views.InvoicePDFView.as_view(), name='invoice-pdf'),
]
