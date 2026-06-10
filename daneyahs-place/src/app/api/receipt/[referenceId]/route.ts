/**
 * Receipt PDF Generator API
 * GET /api/receipt/[referenceId]
 * 
 * Generates and returns a PDF receipt for a confirmed booking
 */

import { NextRequest, NextResponse } from 'next/server';
import { getBookingByReference } from '@/lib/firebase/firestore';
import { UNITS, formatCurrency, TOUR_TYPE_LABELS } from '@/lib/constants';
import { format } from 'date-fns';
import type { Booking, Unit, TourType } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ referenceId: string }> }
) {
  try {
    const { referenceId } = await params;

    if (!referenceId) {
      return NextResponse.json({ error: 'Reference ID is required' }, { status: 400 });
    }

    // Get booking
    const booking = await getBookingByReference(referenceId);

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Only allow receipt download for confirmed bookings
    if (booking.paymentStatus !== 'CONFIRMED') {
      return NextResponse.json({ error: 'Receipt only available for confirmed bookings' }, { status: 403 });
    }

    // Generate HTML receipt (can be converted to PDF with a library in production)
    const unit = UNITS[booking.unit];
    const receiptHtml = generateReceiptHtml(booking, unit);

    // Return as HTML for now (in production, use @react-pdf/renderer or similar)
    return new NextResponse(receiptHtml, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `inline; filename="receipt-${referenceId}.html"`,
      },
    });

  } catch (error) {
    console.error('Receipt generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate receipt' },
      { status: 500 }
    );
  }
}

function generateReceiptHtml(booking: Booking, unit: Unit): string {
  const checkInDate = format(booking.checkIn, 'MMMM d, yyyy h:mm a');
  const checkOutDate = format(booking.checkOut, 'MMMM d, yyyy h:mm a');
  const confirmedDate = booking.confirmedAt 
    ? format(booking.confirmedAt, 'MMMM d, yyyy h:mm a')
    : format(booking.createdAt, 'MMMM d, yyyy h:mm a');

  const tourTypeLabel = TOUR_TYPE_LABELS[booking.tourType as TourType];

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Receipt - ${booking.referenceId}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #f9f7f2;
      color: #0a3d2e;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    .receipt {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(10, 61, 46, 0.1);
      overflow: hidden;
    }
    .header {
      background: #0a3d2e;
      color: #f9f7f2;
      padding: 30px;
      text-align: center;
    }
    .logo {
      font-size: 28px;
      font-weight: bold;
      margin-bottom: 5px;
    }
    .logo span {
      color: #d4af37;
    }
    .tagline {
      font-size: 12px;
      opacity: 0.8;
    }
    .status-badge {
      display: inline-block;
      background: #22c55e;
      color: white;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      margin-top: 15px;
      text-transform: uppercase;
    }
    .content {
      padding: 30px;
    }
    .reference {
      text-align: center;
      padding: 20px;
      background: #f9f7f2;
      border-radius: 12px;
      margin-bottom: 25px;
    }
    .reference-label {
      font-size: 12px;
      color: #666;
      margin-bottom: 5px;
    }
    .reference-id {
      font-size: 24px;
      font-weight: bold;
      color: #d4af37;
      letter-spacing: 2px;
    }
    .section {
      margin-bottom: 25px;
    }
    .section-title {
      font-size: 14px;
      font-weight: 600;
      color: #0a3d2e;
      border-bottom: 2px solid #d4af37;
      padding-bottom: 8px;
      margin-bottom: 15px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }
    .info-item {
      padding: 10px;
      background: #f9f7f2;
      border-radius: 8px;
    }
    .info-label {
      font-size: 11px;
      color: #666;
      margin-bottom: 4px;
    }
    .info-value {
      font-weight: 600;
      color: #0a3d2e;
    }
    .line-items {
      width: 100%;
      border-collapse: collapse;
    }
    .line-items th {
      text-align: left;
      font-size: 11px;
      color: #666;
      padding: 8px 0;
      border-bottom: 1px solid #e5e5e5;
    }
    .line-items td {
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
    }
    .line-items .amount {
      text-align: right;
      font-weight: 500;
    }
    .totals {
      margin-top: 20px;
      padding-top: 15px;
      border-top: 2px solid #0a3d2e;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
    }
    .total-row.grand {
      font-size: 18px;
      font-weight: bold;
      color: #d4af37;
      padding-top: 15px;
      border-top: 1px solid #e5e5e5;
      margin-top: 10px;
    }
    .footer {
      text-align: center;
      padding: 25px 30px;
      background: #f9f7f2;
      font-size: 12px;
      color: #666;
    }
    .footer p {
      margin-bottom: 5px;
    }
    .footer .contact {
      color: #0a3d2e;
      font-weight: 500;
    }
    @media print {
      body {
        padding: 0;
        background: white;
      }
      .receipt {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div class="logo">Daneyah's <span>Place</span></div>
      <div class="tagline">Private Resort</div>
      <div class="status-badge">Confirmed & Paid</div>
    </div>
    
    <div class="content">
      <div class="reference">
        <div class="reference-label">Booking Reference</div>
        <div class="reference-id">${booking.referenceId}</div>
      </div>
      
      <div class="section">
        <div class="section-title">Booking Details</div>
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Unit</div>
            <div class="info-value">${unit.name}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Tour Type</div>
            <div class="info-value">${tourTypeLabel}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Check-in</div>
            <div class="info-value">${checkInDate}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Check-out</div>
            <div class="info-value">${checkOutDate}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Guests</div>
            <div class="info-value">${booking.guestCount} pax</div>
          </div>
          <div class="info-item">
            <div class="info-label">Confirmed On</div>
            <div class="info-value">${confirmedDate}</div>
          </div>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">Guest Information</div>
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Name</div>
            <div class="info-value">${booking.guest.fullName}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Email</div>
            <div class="info-value">${booking.guest.email}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Phone</div>
            <div class="info-value">${booking.guest.phone}</div>
          </div>
          ${booking.guest.address ? `
          <div class="info-item">
            <div class="info-label">Address</div>
            <div class="info-value">${booking.guest.address}</div>
          </div>
          ` : ''}
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">Payment Summary</div>
        <table class="line-items">
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${booking.lineItems.map((item: any) => `
            <tr>
              <td>
                ${item.description}
                ${item.quantity > 1 ? `<br><small style="color:#666">${item.quantity} × ${formatCurrency(item.unitPrice)}</small>` : ''}
              </td>
              <td class="amount">${formatCurrency(item.total)}</td>
            </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="totals">
          <div class="total-row">
            <span>Subtotal</span>
            <span>${formatCurrency(booking.subtotal)}</span>
          </div>
          <div class="total-row">
            <span>Security Deposit (Refundable)</span>
            <span>${formatCurrency(booking.securityDeposit)}</span>
          </div>
          <div class="total-row grand">
            <span>Total Paid</span>
            <span>${formatCurrency(booking.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>Thank you for choosing Daneyah's Place!</strong></p>
      <p>For questions or concerns, please contact us:</p>
      <p class="contact">book@daneyahsplace.com | +63 917 123 4567</p>
      <p style="margin-top: 15px; font-size: 10px; color: #999;">
        This receipt was generated on ${format(new Date(), 'MMMM d, yyyy h:mm a')}
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
