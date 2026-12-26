"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const [cart, setCart] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState('');
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [serverItems, setServerItems] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(savedCart);

    const savedEmail = localStorage.getItem("email") || localStorage.getItem("user_email") || "";
    if (savedEmail) setEmail(savedEmail);

    const fetchPreview = async () => {
      if (savedCart.length === 0) {
        setPreviewLoading(false);
        return;
      }

      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
        const url = API_URL
          ? `${API_URL.replace(/\/$/, "")}/api/orders/preview/`
          : "/api/orders/preview/";

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: savedCart.map((i: any) => ({
              product: i.id,
              quantity: i.qty || 1
            }))
          }),
        });

        const text = await res.text();
        let data: any = {};
        try { data = JSON.parse(text); }
        catch { throw new Error(text.slice(0, 300) || "Server did not return JSON"); }

        if (!res.ok) throw new Error(data.error || data.detail || "Could not calculate total");

        setServerTotal(data.total);
        setServerItems(data.items || []);
      } catch (err: any) {
        setPreviewError(err.message || "Could not calculate total from server");
      }
      setPreviewLoading(false);
    };

    fetchPreview();
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (serverTotal === null) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("access") || "";
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
      const url = API_URL ? `${API_URL.replace(/\/$/, "")}/api/orders/` : "/api/orders/";

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          full_name: name,
          email,
          phone,
          address,
          items: cart.map(i => ({
            product: i.id,
            quantity: i.qty || 1
          }))
        }),
      });

      const text = await res.text();
      let data: any = {};
      try { data = JSON.parse(text); }
      catch { throw new Error(text.slice(0, 300) || "Server did not return JSON"); }

      if (!res.ok) throw new Error(data.error || data.detail || JSON.stringify(data).slice(0, 300));
      if (!data.authorization_url) throw new Error("No Paystack URL returned from backend");

      if (data.total !== serverTotal) {
        setServerTotal(data.total);
        setServerItems(data.items || serverItems);
        alert(`Total changed to ₦${Number(data.total).toLocaleString()}. Please review and click Pay again.`);
        setLoading(false);
        return;
      }

      localStorage.setItem("cart", "[]");
      window.location.href = data.authorization_url;
    } catch (err: any) {
      alert(err.message || "Failed to fetch - backend not reachable");
    }
    setLoading(false);
  };

  if (cart.length === 0 && !previewLoading) {
    return (
      <div className="p-8 text-center">
        <p>Cart empty</p>
        <button onClick={() => router.push('/shop')} className="mt-4 bg-black text-white px-6 py-3 rounded-full">
          Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-3xl font-black">CHECKOUT</h1>

      <div className="mt-6 bg-white rounded-[24px] p-6 border">
        <div className="flex justify-between items-center">
          <h2 className="font-bold">Order Summary</h2>
          <button onClick={() => router.push('/cart')} className="text-sm underline">
            Edit Cart
          </button>
        </div>

        {previewLoading ? (
          <p className="text-sm text-zinc-500 mt-4">Calculating total from server...</p>
        ) : previewError ? (
          <p className="text-sm text-red-500 mt-4">{previewError}</p>
        ) : (
          <>
            <div className="space-y-3 mt-4">
              {serverItems.map((item: any) => (
                <div key={item.product} className="flex justify-between text-sm">
                  <span>{item.name} x{item.quantity}</span>
                  <span className="font-bold">₦{Number(item.line_total).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="border-t mt-4 pt-4 flex justify-between">
              <span className="font-bold">Server Confirmed Total</span>
              <span className="text-xl font-black">₦{Number(serverTotal).toLocaleString()}</span>
            </div>
          </>
        )}
      </div>

      <form onSubmit={handleCheckout} className="mt-4 bg-white rounded-[24px] p-6 border space-y-4">
        <input required placeholder="Full Name" className="w-full bg-zinc-50 border rounded-full px-5 py-3.5 text-sm outline-none" value={name} onChange={e => setName(e.target.value)} />
        <input required type="email" placeholder="Email Address e.g. test123@gmail.com" className="w-full bg-zinc-50 border rounded-full px-5 py-3.5 text-sm outline-none" value={email} onChange={e => setEmail(e.target.value)} />
        <input required placeholder="Phone e.g. 0803..." className="w-full bg-zinc-50 border rounded-full px-5 py-3.5 text-sm outline-none" value={phone} onChange={e => setPhone(e.target.value)} />
        <textarea required placeholder="Delivery Address" rows={3} className="w-full bg-zinc-50 border rounded-[20px] px-5 py-3.5 text-sm outline-none" value={address} onChange={e => setAddress(e.target.value)} />

        <button
          disabled={loading || previewLoading || !!previewError || serverTotal === null}
          className="w-full bg-black text-white rounded-full py-4 text-sm font-semibold disabled:opacity-50"
        >
          {loading
            ? 'Creating Order...'
            : previewLoading
              ? 'Calculating Total...'
              : `Pay ₦${Number(serverTotal || 0).toLocaleString()} - Place Order`}
        </button>
      </form>
    </div>
  );
}
