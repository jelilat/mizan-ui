import { useState, useEffect } from 'react';
import { Code, Copy, CheckCircle, Play, ExternalLink } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import MizanPay from '../sdk/mizanpay';

export default function SDKDemo() {
  const [searchParams] = useSearchParams();
  const [apiKey, setApiKey] = useState(searchParams.get('apiKey') || 'sk_live_your_api_key_here');
  const [amount, setAmount] = useState(searchParams.get('amount') || '500.00');
  const [description, setDescription] = useState('Premium Subscription - Annual');
  const [copied, setCopied] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const codeExample = `import MizanPay from './mizanpay';

const mizanpay = new MizanPay({
  apiKey: '${apiKey}'
});

async function createPayment() {
  const paymentLink = await mizanpay.createPaymentLink({
    amount: ${amount},
    description: '${description}',
    metadata: {
      productId: 'premium-annual',
      customerId: 'cust_12345'
    }
  });

  console.log('Payment link:', paymentLink.url);
}

createPayment();`;

  const webhookExample = `// Listen for payment notifications
const unsubscribe = mizanpay.onPaymentReceived((transaction) => {
  console.log('Payment received!');
  console.log('Amount:', transaction.amount);
  console.log('Payment plan:', transaction.paymentPlan);
  console.log('Payer:', transaction.borrowerAddress);

  // Fulfill order, update database, etc.
  fulfillOrder(transaction);
});

// Later, stop listening
unsubscribe();`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateLink = async () => {
    setGenerating(true);
    setError('');
    setGeneratedLink('');

    try {
      const mizanpay = new MizanPay({ apiKey });
      const link = await mizanpay.createPaymentLink({
        amount: parseFloat(amount),
        description,
        metadata: {
          demo: true,
          timestamp: new Date().toISOString()
        }
      });

      setGeneratedLink(link.url);
    } catch (err: any) {
      setError(err.message || 'Failed to generate payment link');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-[#72ae92]/5 pt-24 px-4 sm:px-6 lg:px-8 pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Interactive SDK Demo</h1>
          <p className="text-lg text-gray-600">
            Try out the MizanPay SDK with live code examples. Change parameters and see results instantly.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Code className="w-6 h-6 text-[#72ae92]" />
                Configuration
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    API Key
                  </label>
                  <input
                    type="text"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk_live_..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Get your API key from the Dashboard → API Keys tab
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Amount (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleGenerateLink}
                  disabled={generating || !apiKey.startsWith('sk_live_')}
                  className="w-full bg-gradient-to-r from-[#72ae92] to-[#5f9278] text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {generating ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Generate Payment Link
                    </>
                  )}
                </button>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                    {error}
                  </div>
                )}

                {generatedLink && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                    <p className="text-sm font-semibold text-green-900 mb-2">Payment Link Generated!</p>
                    <div className="flex items-center gap-2">
                      <a
                        href={generatedLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-sm text-green-700 hover:text-green-900 underline font-mono break-all"
                      >
                        {generatedLink}
                      </a>
                      <button
                        onClick={() => copyToClipboard(generatedLink)}
                        className="flex-shrink-0 p-2 hover:bg-green-100 rounded-lg transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 text-green-700" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#72ae92] to-[#5f9278] rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-3">Quick Setup</h3>
              <ol className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="font-bold">1.</span>
                  <span>Copy the SDK files from /src/sdk/ directory</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">2.</span>
                  <span>Get your API key from Dashboard → API Keys</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">3.</span>
                  <span>Initialize MizanPay with your API key</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">4.</span>
                  <span>Create payment links and listen for payments</span>
                </li>
              </ol>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl shadow-lg border border-gray-800 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-300">example.ts</span>
                </div>
                <button
                  onClick={() => copyToClipboard(codeExample)}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  {copied ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <Copy className="w-5 h-5 text-gray-400" />
                  )}
                </button>
              </div>
              <div className="p-6 overflow-x-auto">
                <pre className="text-sm text-gray-300 leading-relaxed">
                  <code>{codeExample}</code>
                </pre>
              </div>
            </div>

            <div className="bg-gray-900 rounded-2xl shadow-lg border border-gray-800 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-300">webhooks.ts</span>
                </div>
                <button
                  onClick={() => copyToClipboard(webhookExample)}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  {copied ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <Copy className="w-5 h-5 text-gray-400" />
                  )}
                </button>
              </div>
              <div className="p-6 overflow-x-auto">
                <pre className="text-sm text-gray-300 leading-relaxed">
                  <code>{webhookExample}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="w-12 h-12 bg-[#72ae92]/10 rounded-xl flex items-center justify-center mb-4">
              <Code className="w-6 h-6 text-[#72ae92]" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Simple Integration</h3>
            <p className="text-sm text-gray-600">
              Just 3 lines of code to accept payments. No complex setup or configuration required.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="w-12 h-12 bg-[#f49065]/10 rounded-xl flex items-center justify-center mb-4">
              <Play className="w-6 h-6 text-[#f49065]" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Real-time Notifications</h3>
            <p className="text-sm text-gray-600">
              Get instant payment notifications without managing webhooks or servers.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="w-12 h-12 bg-[#72ae92]/10 rounded-xl flex items-center justify-center mb-4">
              <ExternalLink className="w-6 h-6 text-[#72ae92]" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Flexible Payment Plans</h3>
            <p className="text-sm text-gray-600">
              Customers choose: pay now, 30-day lump sum, or 4 bi-weekly installments.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
