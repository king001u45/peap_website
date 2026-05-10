import io
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from django.core.files.base import ContentFile
from core.models import ExchangeRate
from core.currency import format_ugx, format_usd


def generate_invoice_pdf(invoice):
    """Generate a PDF invoice in UGX with USD equivalent and save it."""
    rate = ExchangeRate.get_current_rate()
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4,
                            rightMargin=20*mm, leftMargin=20*mm,
                            topMargin=20*mm, bottomMargin=20*mm)

    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("PEAP Technologies", styles['Title']))
    story.append(Paragraph("Device Repair Management Platform", styles['Normal']))
    story.append(Spacer(1, 10*mm))

    story.append(Paragraph(f"<b>Invoice #:</b> {invoice.id}", styles['Normal']))
    story.append(Paragraph(f"<b>Date:</b> {invoice.created_at.strftime('%B %d, %Y')}", styles['Normal']))
    story.append(Paragraph(f"<b>Currency:</b> Uganda Shillings (UGX) · Exchange rate: 1 USD = {rate:,.0f} UGX", styles['Normal']))
    story.append(Spacer(1, 5*mm))

    customer = invoice.customer
    story.append(Paragraph("<b>Billed To:</b>", styles['Normal']))
    story.append(Paragraph(f"{customer.get_full_name() or customer.username}", styles['Normal']))
    story.append(Paragraph(f"{customer.email}", styles['Normal']))
    if customer.phone:
        story.append(Paragraph(f"{customer.phone}", styles['Normal']))
    story.append(Spacer(1, 5*mm))

    repair = invoice.repair
    story.append(Paragraph("<b>Repair Details:</b>", styles['Normal']))
    data = [
        ['Repair #', str(repair.id)],
        ['Device', f"{repair.device_brand or ''} {repair.device_model or ''} ({repair.get_device_type_display()})".strip()],
        ['Issue', repair.issue_description],
        ['Status', repair.get_status_display()],
    ]
    table = Table(data, colWidths=[50*mm, 120*mm])
    table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
        ('PADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(table)
    story.append(Spacer(1, 5*mm))

    story.append(Paragraph("<b>Payment Summary:</b>", styles['Normal']))
    financial_data = [
        ['', 'UGX', 'USD (approx.)'],
        ['Amount Due',   format_ugx(invoice.amount_due),        format_usd(invoice.amount_due, rate)],
        ['Amount Paid',  format_ugx(invoice.amount_paid),       format_usd(invoice.amount_paid, rate)],
        ['Balance',      format_ugx(invoice.balance_remaining), format_usd(invoice.balance_remaining, rate)],
        ['Payment Method', invoice.get_payment_method_display(), ''],
        ['Payment Status', invoice.get_payment_status_display(), ''],
    ]
    fin_table = Table(financial_data, colWidths=[55*mm, 65*mm, 50*mm])
    fin_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
        ('BACKGROUND', (0, 3), (-1, 3), colors.lightyellow),
        ('PADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(fin_table)

    if invoice.notes:
        story.append(Spacer(1, 5*mm))
        story.append(Paragraph(f"<b>Notes:</b> {invoice.notes}", styles['Normal']))

    doc.build(story)
    buffer.seek(0)

    filename = f"invoice_{invoice.id}.pdf"
    invoice.pdf_file.save(filename, ContentFile(buffer.read()), save=True)
    return invoice
