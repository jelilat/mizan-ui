# MizanPay Merchant SDK

## 3-Line Integration

```typescript
const mizanpay = new MizanPay({ merchantId: 'your-id', supabaseUrl: '...', supabaseAnonKey: '...' });
const link = await mizanpay.createPaymentLink({ amount: 500, description: 'Annual Subscription' });
console.log('Payment URL:', link.url); // Share with customer
```

## Features

- Generate payment links programmatically
- Support for 3 payment plans (immediate, 30-day, 4-installments)
- Real-time payment notifications via webhooks
- Full transaction history and status tracking
- TypeScript support with full type definitions
- Works in Node.js, Next.js, Express, and any JavaScript environment

## Documentation

See [SDK_DOCS.md](../../SDK_DOCS.md) in the project root for complete documentation, examples, and API reference.

## Quick Examples

### Create Payment Link
```typescript
const paymentLink = await mizanpay.createPaymentLink({
  amount: 299.99,
  description: 'Order #12345',
  metadata: { orderId: '12345', customer: 'customer@email.com' }
});
```

### Listen for Payments
```typescript
mizanpay.onPaymentReceived((transaction) => {
  console.log('Payment received:', transaction.amount);
  fulfillOrder(transaction);
});
```

### List Transactions
```typescript
const transactions = await mizanpay.listTransactions();
```

## Files

- `mizanpay.ts` - Main SDK class
- `example.ts` - Working example code
- `README.md` - This file

## Getting Started

1. Get your merchant ID from the [MizanPay Dashboard](https://mizan-pay.netlify.app/dashboard)
2. Copy `mizanpay.ts` into your project
3. Install dependencies: `npm install @supabase/supabase-js`
4. Initialize and start accepting payments!
