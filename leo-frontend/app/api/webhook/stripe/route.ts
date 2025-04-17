import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-03-31.basil'
});

// This is your Stripe webhook secret for verifying events
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const headersList = headers();
    const signature = headersList.get('stripe-signature');

    if (!signature || !webhookSecret) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    let event: Stripe.Event;
    
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    if (event.type === 'payment_intent.succeeded') {
      const payment = event.data.object as Stripe.PaymentIntent;
      const customerId = payment.customer as string;
      const amount = payment.amount;
      const currency = payment.currency;
      const paymentMethod = payment.payment_method as string || 'unknown';
      
      /*
      Schema:
      - payments
        - id: string
        - customer_id: string
        - amount: number
        - currency: string
        - payment_method: string
        - status: 'completed' | 'failed'
        - created_at: timestamp
        - metadata: jsonb
      */
      
      await processPayment({
        id: payment.id,
        customerId,
        amount,
        currency,
        paymentMethod,
        metadata: payment.metadata
      });
    }

    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 });
  }
}

async function processPayment(data: {
  id: string;
  customerId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  metadata: Stripe.Metadata;
}) {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // [DB_UPDATE_BLOCK]
  // - Insert payment record
  // - Update customer subscription status
  // - Update usage quotas
  // - Record transaction history
  // [/DB_UPDATE_BLOCK]
} 