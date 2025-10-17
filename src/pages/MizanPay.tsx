import { useState, useEffect } from 'react';
import { ShoppingBag, Zap, Shield, CheckCircle, Sparkles, TrendingUp, ArrowRight, Link, Store } from 'lucide-react';
import { ConnectWallet, Wallet as OnchainWallet } from '@coinbase/onchainkit/wallet';
import { useAccount } from 'wagmi';
import PaymentLinkGenerator from '../components/PaymentLinkGenerator';
import MerchantRegistration from '../components/MerchantRegistration';
import MerchantDashboard from '../components/MerchantDashboard';
import { supabase } from '../lib/supabase';

export default function MizanPay() {
  const { address, isConnected } = useAccount();
  const [isMerchant, setIsMerchant] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showMerchantSection, setShowMerchantSection] = useState(false);

  useEffect(() => {
    if (isConnected && address) {
      checkMerchantStatus();
    } else {
      setLoading(false);
      setIsMerchant(false);
    }
  }, [isConnected, address]);

  const checkMerchantStatus = async () => {
    if (!address) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('merchants')
        .select('id')
        .eq('wallet_address', address)
        .maybeSingle();

      if (error) throw error;
      setIsMerchant(!!data);
    } catch (error) {
      console.error('Error checking merchant status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMerchantRegistered = () => {
    setIsMerchant(true);
  };

  const scrollToMerchantSection = () => {
    setShowMerchantSection(true);
    setTimeout(() => {
      document.getElementById('merchant-portal')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-[#72ae92]/5">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-block">
                <span className="bg-[#f49065]/20 text-[#f49065] px-4 py-2 rounded-full text-sm font-semibold border border-[#f49065]/30">
                  Zero Interest. Zero Penalties.
                </span>
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
                Shop Now.
                <br />
                <span className="bg-gradient-to-r from-[#72ae92] to-[#f49065] bg-clip-text text-transparent">
                  Pay Later.
                </span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                MizanPay lets customers split payments while merchants get paid instantly.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="group bg-gradient-to-r from-[#72ae92] to-[#72ae92]/80 text-white px-8 py-4 rounded-full font-semibold text-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2">
                  For Shoppers
                  <ShoppingBag className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                </button>
                <button
                  onClick={scrollToMerchantSection}
                  className="group bg-white text-gray-900 px-8 py-4 rounded-full font-semibold text-lg hover:shadow-xl hover:scale-105 transition-all border-2 border-gray-200 flex items-center justify-center gap-2"
                >
                  For Merchants
                  <TrendingUp className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="relative z-10">
                <div className="bg-white rounded-3xl shadow-2xl p-8 animate-float">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#72ae92] to-[#f49065] rounded-2xl flex items-center justify-center">
                      <ShoppingBag className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Your Purchase</p>
                      <p className="text-2xl font-bold text-gray-900">$360.00</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-[#72ae92] to-[#f49065]/10 rounded-2xl p-4 border border-[#72ae92]/20">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">4 equal payments</span>
                        <span className="text-2xl font-bold text-[#72ae92]">$90</span>
                      </div>
                      <p className="text-xs text-gray-500">0% interest · No hidden fees</p>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 3, 4].map((num) => (
                        <div key={num} className="text-center">
                          <div className={`w-full h-2 rounded-full ${num === 1 ? 'bg-[#72ae92]' : 'bg-gray-200'} mb-1`} />
                          <p className="text-xs text-gray-500">Week {num}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-8 -right-8 w-64 h-64 bg-gradient-to-br from-[#72ae92]/20 to-[#f49065]/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-8 -left-8 w-64 h-64 bg-gradient-to-tr from-[#f49065]/20 to-[#72ae92]/20 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Simple. Fast. <span className="text-[#72ae92]">Fair.</span>
            </h2>
            <p className="text-xl text-gray-600">Get started in three easy steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: CheckCircle,
                title: 'Choose MizanPay at Checkout',
                description: 'Select MizanPay as your payment method at any partner store. Available online and in-app.',
                color: 'from-[#72ae92] to-[#72ae92]/80',
              },
              {
                icon: Zap,
                title: 'Get Approved Instantly',
                description: 'Our smart approval system works in seconds. No lengthy forms, no waiting around.',
                color: 'from-[#f49065] to-[#f49065]/80',
              },
              {
                icon: Shield,
                title: 'Pay Over Time, Zero Interest',
                description: 'Split your purchase into 4 equal payments. No interest, no hidden fees, no surprises.',
                color: 'from-[#72ae92] to-[#f49065]',
              },
            ].map((step, idx) => (
              <div key={idx} className="group">
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2 border border-gray-100 h-full">
                  <div className={`w-16 h-16 bg-gradient-to-br ${step.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Merchant Section */}
      <section id="merchants" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#72ae92]/5 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="bg-white rounded-3xl shadow-2xl p-8 animate-float-delayed">
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-[#72ae92]/10 to-[#f49065]/10 rounded-2xl border border-[#72ae92]/20">
                    <div>
                      <p className="text-sm text-gray-600">Potential Lift</p>
                      <p className="text-lg font-bold text-gray-900">Higher Cart Value</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-[#72ae92]" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-[#f49065]/10 to-[#72ae92]/10 rounded-2xl border border-[#f49065]/20">
                    <div>
                      <p className="text-sm text-gray-600">Expected Benefit</p>
                      <p className="text-lg font-bold text-gray-900">More Conversions</p>
                    </div>
                    <Zap className="w-8 h-8 text-[#f49065]" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-[#72ae92]/10 to-[#f49065]/10 rounded-2xl border border-[#72ae92]/20">
                    <div>
                      <p className="text-sm text-gray-600">Our Promise</p>
                      <p className="text-lg font-bold text-gray-900">Zero Risk</p>
                    </div>
                    <Shield className="w-8 h-8 text-[#72ae92]" />
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-6 order-1 lg:order-2">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Grow Sales.
                <br />
                <span className="text-[#72ae92]">Get Paid Instantly.</span>
              </h2>
              <p className="text-xl text-gray-600 leading-relaxed">
                Offer instalments to customers while receiving the full payment upfront. Boost conversions, increase cart values, and grow your business with zero risk.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#72ae92] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-gray-700">Full payment upfront, no risk of defaults</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#72ae92] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-gray-700">Easy integration with your existing checkout</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#72ae92] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-gray-700">Transparent pricing, no hidden costs</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                <button className="group bg-gradient-to-r from-[#72ae92] to-[#72ae92]/80 text-white px-8 py-4 rounded-full font-semibold text-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                  Integrate SDK
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="group bg-white border-2 border-[#72ae92] text-[#72ae92] px-8 py-4 rounded-full font-semibold text-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                  <Link className="w-5 h-5" />
                  Generate Link
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Link Generator Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              No Code? No Problem.
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Generate a payment link in seconds and share it anywhere. Perfect for invoices, social media, or quick sales.
            </p>
          </div>
          <PaymentLinkGenerator />
        </div>
      </section>

      {/* Ethical Promise Section */}
      <section id="promise" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-block mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-[#72ae92] to-[#f49065] rounded-3xl flex items-center justify-center mx-auto shadow-xl">
              <Shield className="w-10 h-10 text-white" />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            No Interest. No Penalties.
            <br />
            <span className="text-[#72ae92]">Just Fairness.</span>
          </h2>
          <p className="text-xl text-gray-600 leading-relaxed mb-12 max-w-3xl mx-auto">
            MizanPay is built on real commerce — not debt. We believe in making shopping accessible without trapping customers in cycles of interest and fees. Fair payments for everyone.
          </p>
          <div className="grid md:grid-cols-3 gap-8 mt-12">
            {[
              { label: '0% Interest', description: 'Always' },
              { label: 'No Late Fees', description: 'Ever' },
              { label: 'No Hidden Costs', description: 'Guaranteed' },
            ].map((item, idx) => (
              <div key={idx} className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border-2 border-[#72ae92]/20">
                <p className="text-3xl font-bold text-[#72ae92] mb-2">{item.label}</p>
                <p className="text-gray-600 font-medium">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Merchant Portal Section */}
      {showMerchantSection && (
        <section id="merchant-portal" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-block mb-4">
                <span className="bg-[#72ae92]/20 text-[#72ae92] px-4 py-2 rounded-full text-sm font-semibold border border-[#72ae92]/30">
                  Merchant Portal
                </span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                {isConnected ? (isMerchant ? 'Your Dashboard' : 'Get Started') : 'Connect Your Wallet'}
              </h2>
              <p className="text-xl text-gray-600">
                {isConnected
                  ? isMerchant
                    ? 'Manage your business and track your earnings'
                    : 'Register your business to start accepting payments'
                  : 'Connect your wallet to access the merchant portal'}
              </p>
            </div>

            {!isConnected ? (
              <div className="max-w-md mx-auto">
                <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#72ae92] to-[#f49065] rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <Store className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Connect Wallet</h3>
                  <p className="text-gray-600 mb-6 text-center">
                    Connect your wallet to register as a merchant or access your dashboard
                  </p>
                  <div className="flex justify-center">
                    <OnchainWallet>
                      <ConnectWallet className="w-full" />
                    </OnchainWallet>
                  </div>
                </div>
              </div>
            ) : loading ? (
              <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#72ae92] border-t-transparent" />
              </div>
            ) : isMerchant && address ? (
              <MerchantDashboard walletAddress={address} />
            ) : address ? (
              <MerchantRegistration walletAddress={address} onRegistered={handleMerchantRegistered} />
            ) : null}
          </div>
        </section>
      )}

      {/* Final CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#72ae92] to-[#72ae92]/80 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSI0Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Bring Fair Payments
            <br />
            to Your Customers
          </h2>
          <p className="text-xl text-white/90 mb-10 leading-relaxed">
            Be among the first merchants to offer ethical, interest-free payments
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="group bg-white text-[#72ae92] px-8 py-4 rounded-full font-semibold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center justify-center gap-2">
              Start Now
              <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            </button>
            <button className="group bg-transparent text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white/10 transition-all border-2 border-white flex items-center justify-center gap-2">
              Contact Sales
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
