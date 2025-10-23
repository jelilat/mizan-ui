import { useState, useEffect } from "react";
import {
  Wallet,
  TrendingUp,
  DollarSign,
  PiggyBank,
  Shield,
  ArrowUpRight,
  ArrowDownRight,
  // Clock,
  // CheckCircle,
} from "lucide-react";
import {
  ConnectWallet,
  Wallet as OnchainWallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from "@coinbase/onchainkit/wallet";
import { Address, Avatar, Name, Identity } from "@coinbase/onchainkit/identity";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { mizanAbi } from "../abis";
import { MIZAN_PROTOCOL_ADDRESS, USDC_ADDRESS } from "../constants";
import { erc20Abi, maxUint256 } from "viem";

interface UserData {
  address: string;
  savingsBalance: number;
  savingsEarned: number;
  borrowedAmount: number;
  collateralAmount: number;
  apy: number;
}

export default function Protocol() {
  const { address, isConnected } = useAccount();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [stakeAmount, setStakeAmount] = useState<number>(0);
  const [borrowAmount, setBorrowAmount] = useState<number>(0);

  const { data: savings } = useReadContract({
    address: MIZAN_PROTOCOL_ADDRESS,
    abi: mizanAbi,
    functionName: "getStakedAmount",
    args: [address],
  });

  const { data: borrowedAmount } = useReadContract({
    address: MIZAN_PROTOCOL_ADDRESS,
    abi: mizanAbi,
    functionName: "getBorrowedAmount",
    args: [address],
  });

  const { data: allowance } = useReadContract({
    address: USDC_ADDRESS,
    abi: erc20Abi,
    functionName: "allowance",
    args: [address as `0x${string}`, MIZAN_PROTOCOL_ADDRESS as `0x${string}`],
  });

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  // Load user data when wallet connects
  useEffect(() => {
    if (isConnected && address) {
      // Mock data - will be replaced with actual smart contract data
      setUserData({
        address: `${address.slice(0, 6)}...${address.slice(-4)}`,
        savingsBalance: 5000,
        savingsEarned: 0.5,
        borrowedAmount: 2000,
        collateralAmount: 3000,
        apy: 10,
      });
    } else {
      setUserData(null);
    }
  }, [isConnected, address]);

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-amber-50/30 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-100 to-teal-100 px-4 py-2 rounded-full mb-6">
              <Shield className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-semibold text-gray-700">
                Secure DeFi Protocol
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Mizan Protocol
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
              Connect your wallet to start earning yield on savings or borrow at
              0% interest
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border border-gray-100">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-teal-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Wallet className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Connect Your Wallet
              </h2>
              <p className="text-gray-600">
                Connect your Web3 wallet to access the Mizan Protocol
              </p>
            </div>

            <div className="flex justify-center">
              <OnchainWallet>
                <ConnectWallet className="w-full max-w-md" />
              </OnchainWallet>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center mb-4">
                <PiggyBank className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Earn Yield
              </h3>
              <p className="text-gray-600 text-sm">
                Deposit stablecoins and earn competitive APY
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center mb-4">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Borrow at 0%
              </h3>
              <p className="text-gray-600 text-sm">
                Take loans with no interest charges
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-teal-500 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Secure & Transparent
              </h3>
              <p className="text-gray-600 text-sm">
                All transactions are onchain and auditable
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-amber-50/30 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome back, {userData?.address}</p>
          </div>
          <div className="flex justify-end">
            <OnchainWallet>
              <ConnectWallet>
                <Avatar className="h-6 w-6" />
                <Name />
              </ConnectWallet>
              <WalletDropdown>
                <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                  <Avatar />
                  <Name />
                  <Address hasCopyAddressOnClick={true} />
                </Identity>
                <WalletDropdownDisconnect />
              </WalletDropdown>
            </OnchainWallet>
          </div>
        </div>

        {/* Portfolio Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Savings</p>
              <PiggyBank className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              ${savings ? (Number(savings) / 10 ** 6).toLocaleString() : 0}
            </p>
            <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-4 h-4" />$
              {userData?.savingsEarned.toFixed(2)} earned
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Current APY</p>
              <TrendingUp className="w-5 h-5 text-teal-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{userData?.apy}%</p>
            <p className="text-sm text-gray-500 mt-1">On all deposits</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Borrowed</p>
              <ArrowDownRight className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              $
              {borrowedAmount
                ? (Number(borrowedAmount) / 10 ** 6).toLocaleString()
                : 0}
            </p>
            <p className="text-sm text-gray-500 mt-1">0% interest</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Collateral</p>
              <Shield className="w-5 h-5 text-gray-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              $
              {savings && borrowedAmount
                ? (
                    (Number(savings) - Number(borrowedAmount)) /
                    10 ** 6
                  ).toLocaleString()
                : 0}
            </p>
            <p className="text-sm text-green-600 mt-1">Healthy ratio</p>
          </div>
        </div>

        {/* Main Actions */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Savings Section */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center">
                <PiggyBank className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Savings</h2>
                <p className="text-sm text-gray-600">
                  Earn {userData?.apy}% APY
                </p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (USDC)
                </label>
                <input
                  onChange={(e) =>
                    setStakeAmount(Number(e.target.value) * 10 ** 6)
                  }
                  value={stakeAmount / 10 ** 6}
                  type="number"
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:outline-none text-lg"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setStakeAmount(savings ? Number(savings) * 0.25 : 0)
                  }
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  25%
                </button>
                <button
                  onClick={() =>
                    setStakeAmount(savings ? Number(savings) * 0.5 : 0)
                  }
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  50%
                </button>
                <button
                  onClick={() =>
                    setStakeAmount(savings ? Number(savings) * 0.75 : 0)
                  }
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  75%
                </button>
                <button
                  onClick={() => setStakeAmount(savings ? Number(savings) : 0)}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Max
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  const stakeAmountInUSDC =
                    BigInt(stakeAmount) * BigInt(10 ** 6);
                  if (allowance! < stakeAmountInUSDC) {
                    writeContract({
                      address: USDC_ADDRESS,
                      abi: erc20Abi,
                      functionName: "approve",
                      args: [MIZAN_PROTOCOL_ADDRESS, maxUint256],
                    });
                  } else if (allowance && Number(allowance) >= stakeAmount) {
                    writeContract({
                      address: MIZAN_PROTOCOL_ADDRESS,
                      abi: mizanAbi,
                      functionName: "stake",
                      args: [BigInt(stakeAmount)],
                    });
                  }
                }}
                className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Deposit
              </button>
              <button
                onClick={() => {
                  writeContract({
                    address: MIZAN_PROTOCOL_ADDRESS,
                    abi: mizanAbi,
                    functionName: "unstake",
                    args: [BigInt(stakeAmount) * BigInt(10 ** 6)],
                  });
                }}
                className="flex-1 bg-white border-2 border-amber-500 text-amber-600 py-4 rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Withdraw
              </button>
            </div>

            <div className="mt-6 p-4 bg-amber-50 rounded-xl">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Estimated earnings:</span> $0.00
                per day
              </p>
            </div>
          </div>

          {/* Borrowing Section */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Borrow</h2>
                <p className="text-sm text-gray-600">0% interest loans</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Borrow Amount (USDC)
                </label>
                <input
                  onChange={(e) => setBorrowAmount(Number(e.target.value))}
                  type="number"
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-teal-500 focus:outline-none text-lg"
                />
              </div>
            </div>

            <button
              onClick={() => {
                writeContract({
                  address: MIZAN_PROTOCOL_ADDRESS,
                  abi: mizanAbi,
                  functionName: "requestLoan",
                  args: [BigInt(borrowAmount) * BigInt(10 ** 6)],
                });
              }}
              className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all mb-4"
            >
              Borrow USDC
            </button>

            <div className="mt-6 p-4 bg-teal-50 rounded-xl">
              <p className="text-sm text-gray-700 mb-2">
                <span className="font-semibold">Collateral Ratio:</span> 150%
                (Healthy)
              </p>
              <p className="text-xs text-gray-600">
                Minimum ratio: 110% · Liquidation at 110%
              </p>
            </div>
          </div>
        </div>

        {/* Loan Repayment Section */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center">
              <ArrowUpRight className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Repay Loan</h2>
              <p className="text-sm text-gray-600">
                Pay back your borrowed amount
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Repayment Amount (USDC)
                </label>
                <input
                  onChange={(e) => setBorrowAmount(Number(e.target.value))}
                  value={borrowAmount}
                  type="number"
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:outline-none text-lg"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setBorrowAmount(
                      borrowedAmount ? (Number(borrowedAmount) * 0.25) / 10 ** 6 : 0
                    )
                  }
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  25%
                </button>
                <button
                  onClick={() =>
                    setBorrowAmount(
                      borrowedAmount ? (Number(borrowedAmount) * 0.5) / 10 ** 6 : 0
                    )
                  }
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  50%
                </button>
                <button
                  onClick={() =>
                    setBorrowAmount(
                      borrowedAmount ? (Number(borrowedAmount) * 0.75) / 10 ** 6 : 0
                    )
                  }
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  75%
                </button>
                <button
                  onClick={() =>
                    setBorrowAmount(
                      borrowedAmount ? Number(borrowedAmount) / 10 ** 6 : 0
                    )
                  }
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Max
                </button>
              </div>
              <button
                onClick={() => {
                  const repayAmountInUSDC = BigInt(borrowAmount * 10 ** 6);
                  if (allowance! < repayAmountInUSDC) {
                    writeContract({
                      address: USDC_ADDRESS,
                      abi: erc20Abi,
                      functionName: "approve",
                      args: [MIZAN_PROTOCOL_ADDRESS, maxUint256],
                    });
                  } else if (allowance && Number(allowance) >= borrowAmount * 10 ** 6) {
                    writeContract({
                      address: MIZAN_PROTOCOL_ADDRESS,
                      abi: mizanAbi,
                      functionName: "repayLoan",
                      args: [BigInt(borrowAmount * 10 ** 6)],
                    });
                  }
                }}
                disabled={isPending || isConfirming}
                className="w-full bg-gradient-to-r from-emerald-500 to-green-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending || isConfirming ? "Processing..." : "Repay Loan"}
              </button>
              {isSuccess && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700 font-medium">
                    Transaction successful!
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Outstanding Loan</p>
                <p className="text-3xl font-bold text-gray-900">
                  $
                  {borrowedAmount
                    ? (Number(borrowedAmount) / 10 ** 6).toLocaleString()
                    : 0}
                </p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Repaying:</span> Reduces your
                  borrowed amount and improves your collateral ratio
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Activity & Positions */}
        {/* <div className="grid lg:grid-cols-2 gap-8"> */}
        {/* Recent Activity */}
        {/* <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Recent Activity
            </h2>
            <div className="space-y-4">
              {[
                {
                  type: "deposit",
                  amount: 1000,
                  time: "2 hours ago",
                  status: "completed",
                },
                {
                  type: "withdraw",
                  amount: 500,
                  time: "1 day ago",
                  status: "completed",
                },
                {
                  type: "borrow",
                  amount: 2000,
                  time: "3 days ago",
                  status: "completed",
                },
              ].map((activity, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        activity.type === "deposit"
                          ? "bg-green-100"
                          : activity.type === "withdraw"
                          ? "bg-orange-100"
                          : "bg-blue-100"
                      }`}
                    >
                      {activity.type === "deposit" ? (
                        <ArrowUpRight className="w-5 h-5 text-green-600" />
                      ) : activity.type === "withdraw" ? (
                        <ArrowDownRight className="w-5 h-5 text-orange-600" />
                      ) : (
                        <DollarSign className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 capitalize">
                        {activity.type}
                      </p>
                      <p className="text-sm text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      ${activity.amount.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <CheckCircle className="w-3 h-3" />
                      <span className="capitalize">{activity.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div> */}

        {/* Active Positions */}
        {/* <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Active Positions
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-amber-50 to-white rounded-xl border border-amber-100">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-gray-900">
                    Savings Position
                  </p>
                  <PiggyBank className="w-5 h-5 text-amber-500" />
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-1">
                  ${userData?.savingsBalance.toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  Earning {userData?.apy}% APY
                </p>
              </div>

              <div className="p-4 bg-gradient-to-r from-teal-50 to-white rounded-xl border border-teal-100">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-gray-900">Loan Position</p>
                  <Clock className="w-5 h-5 text-teal-500" />
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-1">
                  ${userData?.borrowedAmount.toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">
                  0% interest · ${userData?.collateralAmount.toLocaleString()}{" "}
                  collateral
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-2">
                  Total Portfolio Value
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  $
                  {(
                    (userData?.savingsBalance || 0) +
                    (userData?.collateralAmount || 0) -
                    (userData?.borrowedAmount || 0)
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </div> */}
        {/* </div> */}
      </div>
    </div>
  );
}
