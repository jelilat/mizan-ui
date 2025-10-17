# MizanPay Merchant SDK

Accept crypto payments with flexible payment plans in just a few lines of code.

## Installation

```bash
npm install @supabase/supabase-js
```

Copy the SDK file from `src/sdk/mizanpay.ts` into your project.

## Quick Start

```typescript
import MizanPay from './sdk/mizanpay';

// Initialize the SDK
const mizanpay = new MizanPay({
  merchantId: 'your-merchant-id',
  supabaseUrl: 'https://eypjgzjgyfqvuugbxzkb.supabase.co',
  supabaseAnonKey: 'your-supabase-anon-key'
});

// Create a payment link
const paymentLink = await mizanpay.createPaymentLink({
  amount: 500.00,
  description: 'Premium Subscription - Annual'
});

console.log('Payment URL:', paymentLink.url);
// Share this URL with your customer
```

That's it! Your customer can now choose between:
- **Pay Now** - Immediate payment
- **30-Day Lump Sum** - Pay in full after 30 days
- **4 Installments** - Pay every 2 weeks over 60 days

## Complete Examples

### E-commerce Checkout

```typescript
import MizanPay from './sdk/mizanpay';

const mizanpay = new MizanPay({
  merchantId: process.env.MIZANPAY_MERCHANT_ID!,
  supabaseUrl: process.env.SUPABASE_URL!,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY!
});

// Create payment link for order
async function createOrderPayment(orderId: string, amount: number) {
  const paymentLink = await mizanpay.createPaymentLink({
    amount: amount,
    description: `Order #${orderId}`,
    metadata: {
      orderId: orderId,
      customer: 'customer@example.com'
    }
  });

  return paymentLink.url;
}

// Use in your checkout flow
const checkoutUrl = await createOrderPayment('ORD-12345', 299.99);
// Redirect customer to: checkoutUrl
```

### Subscription Service

```typescript
import MizanPay from './sdk/mizanpay';

const mizanpay = new MizanPay({
  merchantId: process.env.MIZANPAY_MERCHANT_ID!,
  supabaseUrl: process.env.SUPABASE_URL!,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY!
});

// Create subscription payment
async function createSubscription(userId: string, plan: 'monthly' | 'annual') {
  const amounts = {
    monthly: 29.99,
    annual: 299.99
  };

  const paymentLink = await mizanpay.createPaymentLink({
    amount: amounts[plan],
    description: `${plan} Subscription`,
    metadata: {
      userId: userId,
      subscriptionType: plan
    }
  });

  return paymentLink;
}
```

### Real-time Payment Notifications

```typescript
import MizanPay from './sdk/mizanpay';

const mizanpay = new MizanPay({
  merchantId: process.env.MIZANPAY_MERCHANT_ID!,
  supabaseUrl: process.env.SUPABASE_URL!,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY!
});

// Listen for payment events
const unsubscribe = mizanpay.onPaymentReceived((transaction) => {
  console.log('Payment received!');
  console.log('Amount:', transaction.amount);
  console.log('Plan:', transaction.paymentPlan);
  console.log('Payer:', transaction.borrowerAddress);

  // Fulfill order, activate subscription, etc.
  fulfillOrder(transaction);
});

// Clean up when done
// unsubscribe();
```

### Next.js API Route

```typescript
// app/api/create-payment/route.ts
import { NextResponse } from 'next/server';
import MizanPay from '@/sdk/mizanpay';

const mizanpay = new MizanPay({
  merchantId: process.env.MIZANPAY_MERCHANT_ID!,
  supabaseUrl: process.env.SUPABASE_URL!,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY!
});

export async function POST(request: Request) {
  const { amount, description } = await request.json();

  try {
    const paymentLink = await mizanpay.createPaymentLink({
      amount,
      description
    });

    return NextResponse.json({
      success: true,
      paymentUrl: paymentLink.url,
      linkId: paymentLink.linkId
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to create payment link' },
      { status: 500 }
    );
  }
}
```

### Express.js Server

```typescript
import express from 'express';
import MizanPay from './sdk/mizanpay';

const app = express();
app.use(express.json());

const mizanpay = new MizanPay({
  merchantId: process.env.MIZANPAY_MERCHANT_ID!,
  supabaseUrl: process.env.SUPABASE_URL!,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY!
});

app.post('/api/payment', async (req, res) => {
  try {
    const { amount, description, orderId } = req.body;

    const paymentLink = await mizanpay.createPaymentLink({
      amount,
      description,
      metadata: { orderId }
    });

    res.json({
      success: true,
      paymentUrl: paymentLink.url
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create payment'
    });
  }
});

app.listen(3000);
```

## API Reference

### Constructor

```typescript
new MizanPay(config: MizanPayConfig)
```

**Config Options:**
- `merchantId` (string) - Your merchant ID from MizanPay dashboard
- `supabaseUrl` (string) - Supabase project URL
- `supabaseAnonKey` (string) - Supabase anonymous key

### Methods

#### `createPaymentLink(options)`

Create a new payment link for a customer.

```typescript
const paymentLink = await mizanpay.createPaymentLink({
  amount: 100.00,
  description: 'Product purchase',
  metadata: { orderId: '123' } // optional
});
```

**Returns:** `Promise<PaymentLink>`

#### `getPaymentLink(linkId)`

Retrieve details of a specific payment link.

```typescript
const link = await mizanpay.getPaymentLink('abc12345');
```

**Returns:** `Promise<PaymentLink | null>`

#### `listPaymentLinks()`

Get all payment links for your merchant account.

```typescript
const links = await mizanpay.listPaymentLinks();
```

**Returns:** `Promise<PaymentLink[]>`

#### `deactivatePaymentLink(linkId)`

Deactivate a payment link to prevent further payments.

```typescript
await mizanpay.deactivatePaymentLink('abc12345');
```

**Returns:** `Promise<void>`

#### `listTransactions()`

Get all transactions for your merchant account.

```typescript
const transactions = await mizanpay.listTransactions();
```

**Returns:** `Promise<Transaction[]>`

#### `getTransaction(transactionHash)`

Get details of a specific transaction.

```typescript
const tx = await mizanpay.getTransaction('0x123...');
```

**Returns:** `Promise<Transaction | null>`

#### `onPaymentReceived(callback)`

Listen for real-time payment events.

```typescript
const unsubscribe = mizanpay.onPaymentReceived((transaction) => {
  console.log('Payment received:', transaction);
});

// Later, to stop listening:
unsubscribe();
```

**Returns:** `() => void` (unsubscribe function)

## TypeScript Types

### PaymentLink

```typescript
interface PaymentLink {
  id: string;
  linkId: string;
  url: string;
  amount: number;
  description: string;
  status: 'active' | 'completed' | 'expired';
  createdAt: string;
  metadata?: Record<string, any>;
}
```

### Transaction

```typescript
interface Transaction {
  id: string;
  merchantId: string;
  borrowerAddress: string;
  amount: number;
  paymentPlan: 'immediately' | 'thirty_day_lump_sum' | 'four_instalments';
  status: string;
  transactionHash: string;
  createdAt: string;
}
```

## Getting Your Merchant ID

1. Visit [MizanPay Dashboard](https://mizan-pay.netlify.app/dashboard)
2. Register as a merchant
3. Copy your merchant ID from the dashboard
4. Use it in the SDK configuration

## Payment Plans

Customers can choose from three flexible payment options:

- **Immediately (0)** - Full payment processed right away
- **30-Day Lump Sum (1)** - Full payment due in 30 days
- **4 Installments (2)** - Split into 4 payments, every 2 weeks over 60 days

## Error Handling

```typescript
try {
  const paymentLink = await mizanpay.createPaymentLink({
    amount: 100,
    description: 'Test payment'
  });
} catch (error) {
  console.error('Payment creation failed:', error.message);
  // Handle error appropriately
}
```

## Security Best Practices

1. **Never expose your merchant ID in client-side code** - Always create payment links on your backend
2. **Store credentials in environment variables** - Use `.env` files for sensitive data
3. **Validate payment amounts** - Always verify amounts server-side
4. **Use metadata for tracking** - Store order IDs and user IDs in the metadata field

## Support

For issues or questions:
- Visit: [mizan-pay.netlify.app](https://mizan-pay.netlify.app)
- Check the dashboard for transaction status
- Review real-time payment notifications using `onPaymentReceived()`
