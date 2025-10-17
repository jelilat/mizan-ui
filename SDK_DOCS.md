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

// Initialize the SDK with your API key
const mizanpay = new MizanPay({
  apiKey: 'sk_live_your_api_key_here'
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
  apiKey: process.env.MIZANPAY_API_KEY!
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
  apiKey: process.env.MIZANPAY_API_KEY!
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
  apiKey: process.env.MIZANPAY_API_KEY!
});

// Listen for payment events
const unsubscribe = await mizanpay.onPaymentReceived((transaction) => {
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
  apiKey: process.env.MIZANPAY_API_KEY!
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
  apiKey: process.env.MIZANPAY_API_KEY!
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
- `apiKey` (string, required) - Your API key from MizanPay dashboard
- `supabaseUrl` (string, optional) - Custom Supabase URL (defaults to MizanPay's instance)
- `supabaseAnonKey` (string, optional) - Custom Supabase key (defaults to MizanPay's instance)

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
const unsubscribe = await mizanpay.onPaymentReceived((transaction) => {
  console.log('Payment received:', transaction);
});

// Later, to stop listening:
unsubscribe();
```

**Returns:** `Promise<() => void>` (unsubscribe function)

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

## Getting Your API Key

1. Visit [MizanPay Dashboard](https://mizan-pay.netlify.app/dashboard)
2. Connect your wallet and register as a merchant
3. Go to the **API Keys** tab in the dashboard
4. Click **"New Project"** to create a project
5. Give your project a name (e.g., "My E-commerce Store")
6. Click **"New Key"** to generate an API key
7. Copy the API key immediately (it's only shown once!)
8. Store it securely in your environment variables

**Important:** API keys are only displayed once when created. If you lose it, you'll need to generate a new one.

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

Common errors:
- `Invalid API key` - Your API key is incorrect or has been revoked
- `API key has been revoked` - Generate a new API key from the dashboard
- `Invalid project` - The project associated with your API key was deleted

## Security Best Practices

1. **Never expose your API key in client-side code** - Always create payment links on your backend server
2. **Store API keys in environment variables** - Use `.env` files for sensitive data, never commit keys to Git
3. **Revoke compromised keys immediately** - Generate new keys from the dashboard if a key is exposed
4. **Use separate keys for different environments** - Create different projects for development, staging, and production
5. **Validate payment amounts server-side** - Always verify amounts on your backend before creating payment links
6. **Use metadata for tracking** - Store order IDs and user IDs in the metadata field for easy reconciliation
7. **Monitor key usage** - Check the `last_used_at` timestamp in the dashboard to detect unusual activity

## Environment Variables

Set up your environment variables in a `.env` file:

```bash
# Never commit this file to version control!
MIZANPAY_API_KEY=sk_live_your_actual_api_key_here
```

Then use it in your code:

```typescript
const mizanpay = new MizanPay({
  apiKey: process.env.MIZANPAY_API_KEY!
});
```

## Managing API Keys

### Viewing Keys

In the dashboard's API Keys tab, you can:
- See all your projects
- View all API keys for each project (only prefixes are shown)
- Check when each key was last used
- See which keys have been revoked

### Revoking Keys

If a key is compromised:
1. Go to the API Keys tab
2. Find the key in your project
3. Click the revoke button
4. Generate a new key immediately
5. Update your application with the new key

### Key Prefixes

API keys follow this format:
- **Live keys:** `sk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
- Keys are 40+ characters long
- Only the first 12 characters (prefix) are shown in the dashboard after creation

## Support

For issues or questions:
- Visit: [mizan-pay.netlify.app](https://mizan-pay.netlify.app)
- Check the dashboard for transaction status
- Review real-time payment notifications using `onPaymentReceived()`
- Access your API keys in the dashboard under the "API Keys" tab
