/**
 * API Route: Ingest Bank SMS
 * This endpoint receives SMS from the Android forwarding app
 * and saves payment transactions to Firestore
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { SmsParser } from '@/lib/payment/processor';
import { FieldValue } from 'firebase-admin/firestore';

export async function POST(request: NextRequest) {
  // Verify API Key
  const apiKey = request.headers.get('x-api-key');
  const expectedApiKey = process.env.SMS_API_KEY;

  if (!apiKey || apiKey !== expectedApiKey) {
    console.warn('Unauthorized SMS ingestion attempt');
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { sender, message, timestamp } = body;

    if (!sender || !message) {
      return NextResponse.json(
        { error: 'Missing sender or message' },
        { status: 400 }
      );
    }

    // Parse SMS
    const parsed = SmsParser.parse(sender, message);

    if (!parsed.refNumber || !parsed.amount) {
      console.log('SMS parsed but no ref/amount found', { 
        sender, 
        messagePreview: message.substring(0, 50) 
      });
      return NextResponse.json({ 
        success: true, 
        message: 'SMS received but no payment info extracted' 
      });
    }

    // Save transaction to Firestore
    const db = getAdminDb();
    await db.collection('transactions').doc(parsed.refNumber).set({
      refNumber: parsed.refNumber,
      amount: parsed.amount,
      source: parsed.source,
      rawMessage: message,
      timestamp: FieldValue.serverTimestamp(),
      used: false,
    });

    console.log('Transaction saved', { 
      refNumber: parsed.refNumber, 
      amount: parsed.amount,
      source: parsed.source 
    });

    return NextResponse.json({ 
      success: true, 
      refNumber: parsed.refNumber,
      amount: parsed.amount 
    });
  } catch (error) {
    console.error('Error ingesting SMS:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-API-Key',
    },
  });
}
