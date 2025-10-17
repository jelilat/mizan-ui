import { useState, useEffect, useRef } from 'react';
import { Store, Loader2 } from 'lucide-react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { supabase } from '../lib/supabase';
import { bnplAbi } from '../abis';
import { BNPL_CONTRACT_ADDRESS } from '../constants';

interface MerchantRegistrationProps {
  walletAddress: string;
  onRegistered: () => void;
}

export default function MerchantRegistration({ walletAddress, onRegistered }: MerchantRegistrationProps) {
  const [businessName, setBusinessName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savingToDb, setSavingToDb] = useState(false);
  const savedRef = useRef(false);
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    savedRef.current = false;

    try {
      writeContract({
        address: BNPL_CONTRACT_ADDRESS as `0x${string}`,
        abi: bnplAbi,
        functionName: 'registerMerchant',
        args: [businessName],
      });
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.message || 'Failed to register. Please try again.');
    }
  };

  useEffect(() => {
    const saveMerchantToDatabase = async () => {
      if (!isSuccess || !hash || savedRef.current || savingToDb) return;

      savedRef.current = true;
      setSavingToDb(true);

      try {
        const { error: insertError } = await supabase
          .from('merchants')
          .insert([
            {
              wallet_address: walletAddress,
              business_name: businessName,
              merchant_id: 1,
            },
          ]);

        if (insertError) {
          console.error('Database insert error:', insertError);
          throw insertError;
        }

        onRegistered();
      } catch (err: any) {
        console.error('Database error:', err);
        setError(`Registration successful onchain, but failed to save to database: ${err.message}`);
        savedRef.current = false;
      } finally {
        setSavingToDb(false);
      }
    };

    saveMerchantToDatabase();
  }, [isSuccess, hash, walletAddress, businessName, onRegistered, savingToDb]);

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
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:ring-4 focus:ring-[#72ae92]/10 outline-none transition-all"
                placeholder="Enter your business name"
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
            disabled={isPending || isConfirming || savingToDb}
            className="w-full bg-gradient-to-r from-[#72ae92] to-[#72ae92]/80 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Confirm in wallet...
              </>
            ) : isConfirming ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Registering onchain...
              </>
            ) : savingToDb ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving to database...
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
