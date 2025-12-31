"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Loader2 } from "lucide-react";

interface PaystackButtonProps {
  amount: number;
  email: string;
  storeId: string;
  onSuccess?: (reference: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export default function PaystackButton({
  amount,
  email,
  storeId,
  onSuccess,
  onError,
  disabled = false,
  className = "",
  children
}: PaystackButtonProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (disabled || loading) return;
    
    setLoading(true);
    
    try {
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId, amount, email })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Redirect to Paystack checkout
        window.location.href = data.data.authorization_url;
      } else {
        onError?.(data.error || 'Payment initialization failed');
      }
    } catch (error: any) {
      onError?.(error.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.button
      onClick={handlePayment}
      disabled={disabled || loading}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`
        flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all
        ${disabled || loading 
          ? 'bg-gray-500/20 text-gray-400 cursor-not-allowed' 
          : 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl'
        }
        ${className}
      `}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <CreditCard className="w-5 h-5" />
      )}
      {children || `Pay ₵${amount.toFixed(2)}`}
    </motion.button>
  );
}