import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { ConnectWallet } from "@coinbase/onchainkit/wallet";
import {
  Loader2,
  CheckCircle,
  XCircle,
  ShoppingBag,
  CreditCard,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { bnplAbi } from "../abis";
import { BNPL_CONTRACT_ADDRESS, PYUSD_ADDRESS } from "../constants";
import { erc20Abi, maxUint256 } from "viem";

interface PaymentLink {
  id: string;
  merchant_id: string;
  amount: number;
  description: string;
  status: string;
  created_at: string;
}

interface Merchant {
  id: string;
  business_name: string;
  merchant_id: number;
}

export default function Pay() {
  const { address } = useAccount();
  const { linkId } = useParams<{ linkId: string }>();
  const { isConnected } = useAccount();
  const [paymentLink, setPaymentLink] = useState<PaymentLink | null>(null);
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentPlan, setPaymentPlan] = useState(0);
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const { data: allowance } = useReadContract({
    address: PYUSD_ADDRESS,
    abi: erc20Abi,
    functionName: "allowance",
    args: [address as `0x${string}`, BNPL_CONTRACT_ADDRESS as `0x${string}`],
  });

  useEffect(() => {
    const fetchPaymentLink = async () => {
      if (!linkId) {
        setError("Invalid payment link");
        setLoading(false);
        return;
      }

      try {
        const { data: linkData, error: linkError } = await supabase
          .from("payment_links")
          .select("*")
          .eq("link_id", linkId)
          .maybeSingle();
        if (linkError) throw linkError;
        if (!linkData) {
          setError("Payment link not found");
          setLoading(false);
          return;
        }

        if (linkData.status !== "active") {
          setError("This payment link is no longer active");
          setLoading(false);
          return;
        }

        setPaymentLink(linkData);

        const { data: merchantData, error: merchantError } = await supabase
          .from("merchants")
          .select("id, business_name, merchant_id")
          .eq("id", linkData.merchant_id)
          .maybeSingle();

        if (merchantError) throw merchantError;
        if (!merchantData) {
          setError("Merchant not found");
          setLoading(false);
          return;
        }

        setMerchant(merchantData);
        setLoading(false);
      } catch (err: unknown) {
        console.error("Error fetching payment link:", err);
        setError((err as Error).message ?? "Failed to load payment link");
        setLoading(false);
      }
    };

    fetchPaymentLink();
  }, [linkId]);

  const handlePayment = async () => {
    if (!merchant || !paymentLink) return;
    setError(null);

    const amount = paymentLink.amount * 10 ** 6;
    try {
      if (allowance! < amount) {
        writeContract({
          address: PYUSD_ADDRESS,
          abi: erc20Abi,
          functionName: "approve",
          args: [BNPL_CONTRACT_ADDRESS, maxUint256],
        });
      } else if (allowance && Number(allowance) >= amount) {
        writeContract({
          address: BNPL_CONTRACT_ADDRESS as `0x${string}`,
          abi: bnplAbi,
          functionName: "depositCollateralAndBorrow",
          args: [0, paymentPlan, amount],
        });
      }
    } catch (err: unknown) {
      console.error("Payment error:", err);
      setError((err as Error).message ?? "Failed to process payment");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#72ae92]/10 via-white to-[#f49065]/10 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#72ae92] mx-auto mb-4" />
          <p className="text-gray-600">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (error || !paymentLink || !merchant) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#72ae92]/10 via-white to-[#f49065]/10 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Payment Link Error
          </h1>
          <p className="text-gray-600">{error || "Something went wrong"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#72ae92]/10 via-white to-[#f49065]/10">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#72ae92] to-[#f49065] p-8 text-white">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Payment Request</h1>
            <p className="text-white/90">from {merchant.business_name}</p>
          </div>

          <div className="p-8 space-y-6">
            <div className="bg-gray-50 rounded-2xl p-6">
              <p className="text-sm text-gray-600 mb-1">Description</p>
              <p className="text-lg font-semibold text-gray-900">
                {paymentLink.description}
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#72ae92]/10 to-[#f49065]/10 rounded-2xl p-6 border-2 border-[#72ae92]/20">
              <p className="text-sm text-gray-600 mb-1">Total Amount</p>
              <p className="text-4xl font-bold text-gray-900">
                $
                {paymentLink.amount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Choose Payment Plan
              </label>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPaymentPlan(0)}
                  className={`w-full p-5 rounded-xl border-2 transition-all ${
                    paymentPlan === 0
                      ? "border-[#72ae92] bg-[#72ae92]/10 shadow-lg"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <p className="text-lg font-bold text-gray-900">Pay Now</p>
                      <p className="text-sm text-gray-600">
                        Complete payment immediately
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#72ae92]">
                        $
                        {paymentLink.amount.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentPlan(1)}
                  className={`w-full p-5 rounded-xl border-2 transition-all ${
                    paymentPlan === 1
                      ? "border-[#72ae92] bg-[#72ae92]/10 shadow-lg"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <p className="text-lg font-bold text-gray-900">
                        30-Day Lump Sum
                      </p>
                      <p className="text-sm text-gray-600">
                        Pay in full after 30 days
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#72ae92]">
                        $
                        {paymentLink.amount.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      <p className="text-xs text-gray-500">due in 30 days</p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentPlan(2)}
                  className={`w-full p-5 rounded-xl border-2 transition-all ${
                    paymentPlan === 2
                      ? "border-[#72ae92] bg-[#72ae92]/10 shadow-lg"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <p className="text-lg font-bold text-gray-900">
                        4 Installments
                      </p>
                      <p className="text-sm text-gray-600">
                        Pay every 2 weeks over 60 days
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#72ae92]">
                        $
                        {(paymentLink.amount / 4).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      <p className="text-xs text-gray-500">per payment</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {isSuccess ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-green-900 mb-1">
                  Payment Successful!
                </h3>
                <p className="text-sm text-green-700">
                  Your payment has been processed successfully.
                </p>
              </div>
            ) : !isConnected ? (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800 text-center">
                    Connect your wallet to continue with the payment
                  </p>
                </div>
                <div className="flex justify-center">
                  <ConnectWallet />
                </div>
              </div>
            ) : (
              <>
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <button
                  onClick={handlePayment}
                  disabled={isPending || isConfirming}
                  className="w-full bg-gradient-to-r from-[#72ae92] to-[#f49065] text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Confirm in wallet...
                    </>
                  ) : isConfirming ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing payment...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" />
                      Pay with MizanPay
                    </>
                  )}
                </button>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-600 text-center leading-relaxed">
                    By clicking "Pay with MizanPay", you agree to our terms and
                    conditions.
                    {paymentPlan === 0 &&
                      " Payment will be processed immediately."}
                    {paymentPlan === 1 && " Full payment due in 30 days."}
                    {paymentPlan === 2 &&
                      " Payment split into 4 installments every 2 weeks."}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Powered by{" "}
            <span className="font-semibold text-[#72ae92]">MizanPay</span>
          </p>
        </div>
      </div>
    </div>
  );
}
