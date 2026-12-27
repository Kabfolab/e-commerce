"use client";
import { useEffect, useMemo, useState } from "react";

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    fetch("/api/products/")
      .then(async (r) => {
        if (!r.ok) throw new Error(`Backend ${r.status} - ${(await r.text()).slice(0, 200)}`);
        const data = await r.json();
        setProducts(Array.isArray(data) ? data : data.results || []);
      })
      .catch((err) => {
        setError(err.message);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const getImage = (p: any) => p.image_display_url || p.image || p.image_url || "";

  const getCategory = (p: any) =>
    p.category_name || p.category?.name || (typeof p.category === "string" ? p.category : "") || "General";

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map(getCategory)))],
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = category === "All" || getCategory(p) === category;
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        getCategory(p).toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, category]);

  const addToCart = (product: any) => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = cart.find((c: any) => c.id === product.id);
    if (existing) {
      existing.qty = (existing.qty || 1) + 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, image: getImage(product), qty: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${product.name} added to cart!`);
  };

  if (loading) return <div className="min-h-screen p-8 text-center">Loading real products from backend...</div>;
  if (error) return <div className="min-h-screen p-8 text-center"><h1 className="text-2xl font-bold">Shop - Backend Error</h1><p className="mt-2 text-red-500 text-sm bg-red-50 p-4 rounded-xl">{error}</p></div>;

  return (
    <div className="min-h-screen bg-[#fafaf9] p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center py-6">
          <h1 className="text-2xl font-extrabold">🌿 Shop Products</h1>
          <a href="/cart" className="bg-black text-white px-6 py-2 rounded-full font-bold no-underline">Cart 🛒</a>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="flex-1 bg-white rounded-full px-5 py-3 text-sm outline-none border border-zinc-200 focus:border-black"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white rounded-full px-5 py-3 text-sm outline-none border border-zinc-200"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <p className="text-sm text-zinc-500 mb-4">
          Showing {filtered.length} of {products.length} products
        </p>

        {products.length === 0 ? (
          <div className="bg-white rounded-[1.5rem] p-12 text-center">
            <p className="font-bold">No products yet</p>
            <p className="text-zinc-500 text-sm mt-2">Upload one from Admin page, then refresh.</p>
            <a href="/admin" className="inline-block mt-4 bg-black text-white px-6 py-3 rounded-full text-sm font-bold">Go to Admin Upload</a>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-[1.5rem] p-12 text-center">
            <p className="font-bold">No products match your search</p>
            <button
              onClick={() => { setSearch(""); setCategory("All"); }}
              className="mt-4 bg-black text-white px-6 py-3 rounded-full text-sm font-bold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filtered.map((p) => (
              <div key={p.id} className="bg-white rounded-[1.5rem] p-4 shadow-sm">
                {getImage(p) ? <img src={getImage(p)} alt={p.name} className="w-full h-40 object-cover rounded-xl" /> : <div className="w-full h-40 bg-zinc-100 rounded-xl flex items-center justify-center text-sm text-zinc-400">No Image</div>}
                <p className="text-xs text-zinc-400 mt-3 uppercase tracking-wide">{getCategory(p)}</p>
                <h3 className="font-bold mt-1">{p.name}</h3>
                <p className="text-zinc-500 text-sm">₦{Number(p.price)?.toLocaleString()}</p>
                <button onClick={() => addToCart(p)} className="w-full mt-3 bg-black text-white py-2 rounded-full font-bold text-sm">Add to Cart</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
