import { useState } from 'react';
import { Store, Mail, FileText, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface MerchantRegistrationProps {
  walletAddress: string;
  onRegistered: () => void;
}

export default function MerchantRegistration({ walletAddress, onRegistered }: MerchantRegistrationProps) {
  const [formData, setFormData] = useState({
    business_name: '',
    business_email: '',
    business_description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: insertError } = await supabase
        .from('merchants')
        .insert([
          {
            wallet_address: walletAddress,
            business_name: formData.business_name,
            business_email: formData.business_email,
            business_description: formData.business_description,
          },
        ]);

      if (insertError) throw insertError;

      onRegistered();
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.message || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-[#72ae92] to-[#f49065] rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Store className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Become a Merchant</h2>
          <p className="text-gray-600">
            Register your business to start accepting MizanPay payments
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="business_name" className="block text-sm font-semibold text-gray-700 mb-2">
              Business Name *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Store className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="business_name"
                name="business_name"
                required
                value={formData.business_name}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:ring-4 focus:ring-[#72ae92]/10 outline-none transition-all"
                placeholder="Enter your business name"
              />
            </div>
          </div>

          <div>
            <label htmlFor="business_email" className="block text-sm font-semibold text-gray-700 mb-2">
              Business Email *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="email"
                id="business_email"
                name="business_email"
                required
                value={formData.business_email}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:ring-4 focus:ring-[#72ae92]/10 outline-none transition-all"
                placeholder="business@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="business_description" className="block text-sm font-semibold text-gray-700 mb-2">
              Business Description
            </label>
            <div className="relative">
              <div className="absolute top-3 left-0 pl-4 pointer-events-none">
                <FileText className="w-5 h-5 text-gray-400" />
              </div>
              <textarea
                id="business_description"
                name="business_description"
                rows={4}
                value={formData.business_description}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:ring-4 focus:ring-[#72ae92]/10 outline-none transition-all resize-none"
                placeholder="Tell us about your business..."
              />
            </div>
          </div>

          <div className="bg-[#72ae92]/10 rounded-xl p-4 border border-[#72ae92]/20">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Connected Wallet:</span>
              <br />
              <span className="font-mono text-[#72ae92]">
                {walletAddress.slice(0, 10)}...{walletAddress.slice(-8)}
              </span>
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#72ae92] to-[#72ae92]/80 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Registering...
              </>
            ) : (
              'Register as Merchant'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
