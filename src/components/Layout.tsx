import { Link, useLocation } from 'react-router-dom';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isMizanPay = location.pathname === '/mizanpay';
  const isProtocol = location.pathname === '/protocol';
  const isDashboard = location.pathname === '/dashboard';

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md fixed w-full z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-3">
              <img
                src="/Mizan_Logo_Payment_Transparent.png"
                alt="Mizan Logo"
                className="h-14 w-auto"
              />
              <span className="text-2xl font-bold text-gray-900">
                {isMizanPay ? 'MizanPay' : 'Mizan'}
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              {isMizanPay ? (
                <>
                  <a href="#how" className="text-gray-700 hover:text-[#72ae92] transition-colors font-medium">How It Works</a>
                  <a href="#merchants" className="text-gray-700 hover:text-[#72ae92] transition-colors font-medium">For Merchants</a>
                  <a href="#promise" className="text-gray-700 hover:text-[#72ae92] transition-colors font-medium">Our Promise</a>
                  <Link to="/">
                    <button className="text-gray-700 hover:text-[#72ae92] transition-colors font-medium">
                      Protocol
                    </button>
                  </Link>
                </>
              ) : isDashboard ? (
                <>
                  <Link to="/protocol" className="text-gray-700 hover:text-[#72ae92] transition-colors font-medium">
                    Protocol
                  </Link>
                  <Link to="/mizanpay" className="text-gray-700 hover:text-[#72ae92] transition-colors font-medium">
                    MizanPay
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/protocol" className="text-gray-700 hover:text-amber-600 transition-colors font-medium">
                    Protocol
                  </Link>
                  <Link to="/mizanpay" className="text-gray-700 hover:text-teal-600 transition-colors font-medium">
                    MizanPay
                  </Link>
                  <a href="#" className="text-gray-700 hover:text-gray-900 transition-colors font-medium">
                    Docs
                  </a>
                  <a href="#" className="text-gray-700 hover:text-gray-900 transition-colors font-medium">
                    FAQ
                  </a>
                </>
              )}
              {!isProtocol && !isDashboard && (
                <button className={`${isMizanPay ? 'bg-gradient-to-r from-[#72ae92] to-[#72ae92]/80' : 'bg-gradient-to-r from-amber-500 to-teal-500'} text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all`}>
                  Get Started
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <Link to="/" className="flex items-center gap-3 mb-4">
                <img
                  src="/Mizan_Logo_Payment_Transparent.png"
                  alt="Mizan Logo"
                  className="h-12 w-auto"
                />
                <span className="text-xl font-bold">Mizan</span>
              </Link>
              <p className="text-gray-400 text-sm">Fair payments for everyone.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Products</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/" className="hover:text-amber-400 transition-colors">Mizan Protocol</Link></li>
                <li><Link to="/mizanpay" className="hover:text-teal-400 transition-colors">MizanPay BNPL</Link></li>
                <li><a href="#" className="hover:text-gray-300 transition-colors">Merchant SDK</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-gray-300 transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-gray-300 transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-gray-300 transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-gray-300 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-gray-300 transition-colors">Ethics</a></li>
                <li><a href="#" className="hover:text-gray-300 transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 Mizan. Built on fairness, not debt.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
