import { ArrowRight, Coins, ShoppingBag, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-amber-50/30">
      {/* Hero Section */}
      <section className="pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-100 to-teal-100 px-4 py-2 rounded-full mb-6">
              <Coins className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-semibold text-gray-700">Zero-Interest DeFi Protocol</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Unlock Real-World Credit From{' '}
              <span className="bg-gradient-to-r from-amber-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
                DeFi Liquidity
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed">
              Lend, borrow, and shop without interest. 
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <Link to="/protocol">
                <button className="group bg-gradient-to-r from-amber-500 to-amber-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2">
                  Explore Mizan Protocol
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <Link to="/mizanpay">
                <button className="group bg-white border-2 border-teal-500 text-teal-600 px-8 py-4 rounded-full font-semibold text-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                  Use MizanPay BNPL
                  <ShoppingBag className="w-5 h-5" />
                </button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-100">
                <div className="text-4xl font-bold bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent mb-2">
                  0%
                </div>
                <p className="text-gray-600 font-medium">Interest Rate</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-100">
                <div className="text-4xl font-bold bg-gradient-to-r from-amber-500 to-teal-500 bg-clip-text text-transparent mb-2">
                  Coming Soon
                </div>
                <p className="text-gray-600 font-medium">Public Launch</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our Products
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              A complete ecosystem for zero-interest finance
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-amber-50 to-white rounded-3xl p-8 border-2 border-amber-100 hover:shadow-2xl transition-all group">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Coins className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Mizan Protocol</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Lend and borrow stablecoins at zero interest with transparent, onchain collateral management.
              </p>
              <button className="text-amber-600 font-semibold flex items-center gap-2 group-hover:gap-3 transition-all">
                Explore Protocol
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <Link to="/mizanpay" className="block">
              <div className="bg-gradient-to-br from-teal-50 to-white rounded-3xl p-8 border-2 border-teal-100 hover:shadow-2xl transition-all group h-full">
                <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">MizanPay</h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  Buy now, pay later without interest. Split purchases into 4 instalments while merchants get paid instantly.
                </p>
                <span className="text-teal-600 font-semibold flex items-center gap-2 group-hover:gap-3 transition-all">
                  Learn More
                  <ArrowRight className="w-5 h-5" />
                </span>
              </div>
            </Link>

            <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-8 border-2 border-gray-100 hover:shadow-2xl transition-all group relative">
              <div className="absolute top-4 right-4 bg-gray-200 text-gray-600 text-xs font-bold px-3 py-1 rounded-full">
                COMING SOON
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Merchant SDK</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Easy integration for e-commerce platforms. Accept BNPL payments with zero-interest instalments.
              </p>
              <span className="text-gray-400 font-semibold flex items-center gap-2">
                Available Soon
                <ArrowRight className="w-5 h-5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-amber-500 via-teal-500 to-cyan-500">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Experience Fair Finance?
          </h2>
          <p className="text-xl mb-10 opacity-90">
            Be among the first to experience the future of fair finance
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/protocol">
              <button className="bg-white text-amber-600 px-8 py-4 rounded-full font-semibold text-lg hover:shadow-2xl hover:scale-105 transition-all">
                Launch Protocol
              </button>
            </Link>
            <Link to="/mizanpay">
              <button className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-teal-600 transition-all">
                Try MizanPay
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
