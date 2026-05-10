from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.http import FileResponse

from .models import Invoice, Payment
from .serializers import InvoiceSerializer, InvoiceCreateSerializer, RecordPaymentSerializer, PaymentSerializer
from .utils import generate_invoice_pdf
from core.permissions import IsAdminOrManager, IsStaffMember
from core.utils import log_activity, send_notification


class InvoiceListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return InvoiceCreateSerializer
        return InvoiceSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_customer:
            queryset = Invoice.objects.filter(customer=user)
        else:
            queryset = Invoice.objects.all()
        repair_id = self.request.query_params.get('repair')
        if repair_id:
            queryset = queryset.filter(repair_id=repair_id)
        return queryset

    def perform_create(self, serializer):
        repair = serializer.validated_data['repair']
        invoice = serializer.save(customer=repair.customer)
        generate_invoice_pdf(invoice)
        log_activity(self.request.user, 'payment_event', f'Invoice #{invoice.id} created', repair=repair)


class InvoiceDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_customer:
            return Invoice.objects.filter(customer=user)
        return Invoice.objects.all()


class RecordPaymentView(APIView):
    """Admin/Manager/Technician: record a payment or deposit against an invoice."""
    permission_classes = [permissions.IsAuthenticated, IsStaffMember]

    def post(self, request, invoice_pk):
        try:
            invoice = Invoice.objects.get(pk=invoice_pk)
        except Invoice.DoesNotExist:
            return Response({'detail': 'Invoice not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = RecordPaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment = serializer.save(invoice=invoice, recorded_by=request.user)

        # Regenerate PDF
        generate_invoice_pdf(invoice)

        log_activity(request.user, 'payment_event',
                     f'Payment of UGX {payment.amount:,.0f} recorded for Invoice #{invoice.id}',
                     repair=invoice.repair)
        send_notification(invoice.customer, 'Payment Recorded',
                          f'Payment of UGX {payment.amount:,.0f} recorded on Invoice #{invoice.id}.',
                          repair=invoice.repair)

        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)


class InvoicePDFView(APIView):
    """Download the invoice PDF."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, invoice_pk):
        try:
            invoice = Invoice.objects.get(pk=invoice_pk)
        except Invoice.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        if request.user.is_customer and invoice.customer != request.user:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        if not invoice.pdf_file:
            generate_invoice_pdf(invoice)

        return FileResponse(invoice.pdf_file.open(), content_type='application/pdf',
                            as_attachment=True, filename=f'invoice_{invoice.id}.pdf')
