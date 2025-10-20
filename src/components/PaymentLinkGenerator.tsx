import { useState } from "react";
import { Link, Copy, CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";

interface PaymentLinkGeneratorProps {
  merchantId: string;
}

export default function PaymentLinkGenerator({
  merchantId,
}: PaymentLinkGeneratorProps) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const linkId = crypto.randomUUID().slice(0, 8);

      const { error: insertError } = await supabase
        .from("payment_links")
        .insert([
          {
            link_id: linkId,
            merchant_id: merchantId,
            amount: parseFloat(amount),
            description: description,
            status: "active",
          },
        ]);

      if (insertError) throw insertError;

      const link = `${window.location.origin}/pay/${linkId}`;
      setGeneratedLink(link);
      setAmount("");
      setDescription("");
    } catch (err: unknown) {
      console.error("Error generating payment link:", err);
      setError((err as Error).message || "Failed to generate payment link");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-[#72ae92] to-[#f49065] rounded-2xl flex items-center justify-center">
          <Link className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900">
          Generate Payment Link
        </h3>
      </div>

      <form onSubmit={generateLink} className="space-y-6">
        <div>
          <label
            htmlFor="amount"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
              $
            </span>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
              className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none transition-colors text-lg"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Description
          </label>
          <input
            type="text"
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this payment for?"
            required
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none transition-colors"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-[#72ae92] to-[#72ae92]/80 text-white px-6 py-4 rounded-full font-semibold text-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating...
            </>
          ) : (
            "Generate Payment Link"
          )}
        </button>
      </form>

      {generatedLink && (
        <div className="mt-8 p-6 bg-gradient-to-br from-[#72ae92]/5 to-[#f49065]/5 rounded-2xl border-2 border-[#72ae92]/20">
          <p className="text-sm font-semibold text-gray-700 mb-3">
            Your Payment Link
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-white px-4 py-3 rounded-xl border border-gray-200 overflow-hidden">
              <p className="text-sm text-gray-600 truncate">{generatedLink}</p>
            </div>
            <button
              onClick={copyToClipboard}
              className="flex-shrink-0 bg-[#72ae92] text-white px-4 py-3 rounded-xl hover:bg-[#5f9278] transition-colors flex items-center gap-2"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" />
                  <span className="text-sm font-medium">Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Share this link with your customer to receive payment in instalments
          </p>
        </div>
      )}
    </div>
  );
}
