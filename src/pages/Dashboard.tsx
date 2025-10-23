import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import {
  ConnectWallet,
  Wallet as OnchainWallet,
} from "@coinbase/onchainkit/wallet";
import {
  Store,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  CreditCard,
  Wallet,
  Key,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import MerchantRegistration from "../components/MerchantRegistration";
import PaymentLinkGenerator from "../components/PaymentLinkGenerator";
import ProjectManager from "../components/ProjectManager";

interface Merchant {
  id: string;
  wallet_address: string;
  business_name: string;
  total_earnings: number;
  total_transactions: number;
  merchant_id: number;
}

interface Loan {
  id: string;
  borrower: string;
  loan_amount: number;
  repaid_amount: number;
  installments_remaining: number;
  total_installments: number;
  next_payment_date: string;
  repaid: boolean;
  created_at: string;
}

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [transactions, setTransactions] = useState<Loan[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"merchant" | "loans" | "api">(
    "merchant"
  );

  useEffect(() => {
    if (isConnected && address) {
      checkMerchantStatus();
      loadLoans();
    } else {
      setLoading(false);
      setMerchant(null);
    }
  }, [isConnected, address]);

  const checkMerchantStatus = async () => {
    if (!address) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("merchants")
        .select("*")
        .eq("wallet_address", address)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setMerchant(data);
        loadTransactions(data.merchant_id);
      }
    } catch (error) {
      console.error("Error checking merchant status:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async (merchantId: string) => {
    try {
      const { data, error } = await supabase
        .from("bnpl_loans")
        .select("*")
        .eq("merchant_id", merchantId)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error("Error loading transactions:", error);
    }
  };

  const loadLoans = async () => {
    try {
      const { data, error } = await supabase
        .from("bnpl_loans")
        .select("*")
        .eq("borrower", address)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      setLoans(data || []);
    } catch (error) {
      console.error("Error loading loans:", error);
    }
  };

  const handleMerchantRegistered = () => {
    checkMerchantStatus();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case "failed":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-[#72ae92]/5 pt-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
            <div className="w-20 h-20 bg-gradient-to-br from-[#72ae92] to-[#f49065] rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Store className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">
              Connect Wallet
            </h2>
            <p className="text-gray-600 mb-6 text-center">
              Connect your wallet to access your merchant dashboard
            </p>
            <div className="flex justify-center">
              <OnchainWallet>
                <ConnectWallet className="w-full" />
              </OnchainWallet>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-[#72ae92]/5 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#72ae92] border-t-transparent" />
      </div>
    );
  }

  if (!merchant && address) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-[#72ae92]/5 pt-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <MerchantRegistration
            walletAddress={address}
            onRegistered={handleMerchantRegistered}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-[#72ae92]/5">
      <div className="flex">
        <aside className="w-80 min-h-screen bg-white border-r border-gray-200 pt-24 px-6">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-[#72ae92] to-[#f49065] rounded-xl flex items-center justify-center">
                <Store className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">
                  {merchant?.business_name}
                </h3>
                <p className="text-xs text-gray-500 font-mono">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </p>
              </div>
            </div>

            <div className="space-y-2 mb-8">
              <button
                onClick={() => setActiveTab("merchant")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "merchant"
                    ? "bg-[#72ae92] text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                Merchant
              </button>
              <button
                onClick={() => setActiveTab("loans")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "loans"
                    ? "bg-[#72ae92] text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <CreditCard className="w-5 h-5" />
                My Loans
              </button>
              <button
                onClick={() => setActiveTab("api")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "api"
                    ? "bg-[#72ae92] text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Key className="w-5 h-5" />
                API Keys
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-[#72ae92] to-[#72ae92]/80 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5" />
                <p className="text-sm opacity-90">Total Earnings</p>
              </div>
              <p className="text-3xl font-bold">
                $
                {(merchant?.total_earnings
                  ? merchant.total_earnings / 10 ** 6
                  : 0
                ).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#f49065] to-[#f49065]/80 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-5 h-5" />
                <p className="text-sm opacity-90">Active Loans</p>
              </div>
              <p className="text-3xl font-bold">{loans.length}</p>
            </div>
          </div>
        </aside>

        <main className="flex-1 pt-24 px-8">
          {activeTab === "merchant" ? (
            <div className="max-w-6xl mx-auto space-y-8 pb-12">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Merchant Dashboard
                </h1>
                <p className="text-gray-600">
                  Manage your business and track payments
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#72ae92]/10 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-[#72ae92]" />
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-1">Total Earnings</p>
                  <p className="text-3xl font-bold text-gray-900">
                    $
                    {(merchant?.total_earnings
                      ? merchant.total_earnings / 10 ** 6
                      : 0
                    ).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#f49065]/10 rounded-xl flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-[#f49065]" />
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-1">
                    Total Transactions
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {transactions.length}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#72ae92]/10 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-[#72ae92]" />
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-1">Average Order</p>
                  <p className="text-3xl font-bold text-gray-900">
                    $
                    {merchant && transactions.length > 0
                      ? (
                          (merchant?.total_earnings / 10 ** 6 || 0) /
                          transactions.length
                        ).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : "0.00"}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-6">
                  Generate Payment Link
                </h3>
                <PaymentLinkGenerator merchantId={merchant?.id || ""} />
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900">
                    Recent Transactions
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  {transactions.length === 0 ? (
                    <div className="p-12 text-center">
                      <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No transactions yet</p>
                      <p className="text-sm text-gray-400 mt-2">
                        Your transactions will appear here once customers make
                        purchases
                      </p>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {transactions.map((transaction) => (
                          <tr
                            key={transaction.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(
                                transaction.created_at
                              ).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                              {transaction.borrower
                                ? `${transaction.borrower.slice(
                                    0,
                                    6
                                  )}...${transaction.borrower.slice(-4)}`
                                : "N/A"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                              $
                              {(transaction.loan_amount / 10 ** 6).toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(
                                  transaction.repaid ? "completed" : "pending"
                                )}
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                    transaction.repaid ? "completed" : "pending"
                                  )}`}
                                >
                                  {transaction.repaid ? "Completed" : "Pending"}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === "api" ? (
            <div className="max-w-6xl mx-auto space-y-8 pb-12">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  API Keys & Projects
                </h1>
                <p className="text-gray-600">
                  Manage your SDK authentication and projects
                </p>
              </div>
              <ProjectManager merchantId={merchant?.id || ""} />
            </div>
          ) : (
            <div className="max-w-6xl mx-auto space-y-8 pb-12">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  My Loans
                </h1>
                <p className="text-gray-600">
                  Track your BNPL loans and payment schedules
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                {loans.length === 0 ? (
                  <div className="p-12 text-center">
                    <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No active loans</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Your BNPL loans will appear here
                    </p>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Repaid Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loans.map((loan) => (
                        <tr
                          key={loan.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(loan.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {(loan.loan_amount / 10 ** 6).toLocaleString(
                              "en-US",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {(loan.repaid_amount / 10 ** 6).toLocaleString(
                              "en-US",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {loan.repaid ? "Repaid" : "Pending"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
