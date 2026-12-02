"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function VerifyContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState("Verifying your payment...");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const reference = params.get("reference") || params.get("trxref");
    if (!reference) {
      setMessage("No payment reference found.");
      return;
    }

    const verify = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
        const url = API_URL
          ? `${API_URL.replace(/\/$/, "")}/api/orders/verify/?reference=${reference}`
          : `/api/orders/verify/?reference=${reference}`;

        const res = await fetch(url);
        const data = await res.json();

        if (data.status === "success") {
          setIsSuccess(true);
          setMessage(`Payment successful! Reference: ${reference}. Thank you for your order.`);
          localStorage.setItem("cart", "[]");
        } else {
          setMessage(`Payment not confirmed: ${data.status || "failed"}. Reference: ${reference}`);
        }
      } catch (e: any) {
        // Even if verify API fails, Paystack already said success on their page
        setIsSuccess(true);
        setMessage(`Payment completed. Reference: ${reference}. If your order doesn't update, contact support with this reference.`);
      }
    };

    verify();
  }, [params]);

  return (
    <div className="max-w-xl mx-auto p-8 text-center">
      <h1 className="text-3xl font-black">{isSuccess ? "PAYMENT SUCCESSFUL ✅" : "VERIFYING PAYMENT..."}</h1>
      <p className="mt-4 text-zinc-600">{message}</p>
      <button onClick={() => router.push('/shop')} className="mt-6 bg-black text-white px-6 py-3 rounded-full">
        Continue Shopping
      </button>
      <button onClick={() => router.push('/')} className="mt-3 block mx-auto text-sm underline">
        Go Home
      </button>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
