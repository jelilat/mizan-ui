import MizanPay from './mizanpay';

const mizanpay = new MizanPay({
  merchantId: 'your-merchant-id-here',
  supabaseUrl: 'https://eypjgzjgyfqvuugbxzkb.supabase.co',
  supabaseAnonKey: 'your-supabase-anon-key'
});

async function main() {
  const paymentLink = await mizanpay.createPaymentLink({
    amount: 500.00,
    description: 'Premium Subscription - Annual',
    metadata: {
      productId: 'premium-annual',
      customerId: 'cust_12345'
    }
  });

  console.log('Payment link created!');
  console.log('Share this URL with your customer:', paymentLink.url);

  const unsubscribe = mizanpay.onPaymentReceived((transaction) => {
    console.log('\nPayment received!');
    console.log('Amount:', transaction.amount);
    console.log('Payment plan:', transaction.paymentPlan);
    console.log('Payer address:', transaction.borrowerAddress);
    console.log('Transaction hash:', transaction.transactionHash);
  });
}

main().catch(console.error);
