"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface VerifyPageProps {
  params: Promise<{ storeId: string }>;
}

export default function VerifyPage({ params }: VerifyPageProps) {
  const [storeId, setStoreId] = useState<string>("");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const getParams = async () => {
      const resolvedParams = await params;
      setStoreId(resolvedParams.storeId);
    };
    getParams();
  }, [params]);

  useEffect(() => {
    const verifyPayment = async () => {
      const reference = searchParams.get("reference");
      
      if (!reference) {
        setStatus("error");
        setMessage("Payment reference not found");
        return;
      }

      try {
        const response = await fetch(`/api/payments/verify?reference=${reference}`);
        const data = await response.json();

        if (data.success) {
          setStatus("success");
          setMessage("Payment verified successfully! Your subscription has been updated.");
          
          // Redirect to billing page after 3 seconds
          setTimeout(() => {
            router.push(`/dashboard/${storeId}/billing`);
          }, 3000);
        } else {
          setStatus("error");
          setMessage(data.error || "Payment verification failed");
        }
      } catch (error) {
        setStatus("error");
        setMessage("An error occurred while verifying payment");
      }
    };

    if (storeId) {
      verifyPayment();
    }
  }, [searchParams, router, storeId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/80 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-xl max-w-md w-full text-center"
      >
        {status === "loading" && (
          <>
            <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Payment</h2>
            <p className="text-gray-600">Please wait while we confirm your payment...</p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-6">{message}</p>
            <p className="text-sm text-gray-500">Redirecting to billing page...</p>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h2>
            <p className="text-gray-600 mb-6">{message}</p>
            <Link
              href={`/dashboard/${storeId}/billing`}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Billing
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
}