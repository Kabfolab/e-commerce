'use client';
import { useState, useEffect } from 'react';

export default function AdminPage() {
  const [tab, setTab] = useState('PRODUCTS');
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const API = '/api';

  const load = () => {
    fetch(`${API}/products/`).then(r => r.json()).then(d => setProducts(Array.isArray(d) ? d : []));
    fetch(`${API}/orders/`).then(r => r.json()).then(d => setOrders(Array.isArray(d) ? d : [])).catch(() => {});
  };
  useEffect(() => { load() }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const getImage = (p: any) => p.image_display_url || p.image || p.image_url || '';

  const resetForm = () => {
    setName(''); setPrice(''); setDescription('');
    setFile(null); setPreview(''); setEditingId(null);
  };

  const startEdit = (p: any) => {
    setEditingId(p.id);
    setName(p.name);
    setPrice(String(p.price));
    setDescription(p.description || '');
    setFile(null);
    setPreview(getImage(p));
    setTab('ADD');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId && !file) return alert('Please choose an image file');
    setUploading(true);
    const fd = new FormData();
    fd.append('name', name);
    fd.append('price', price);
    fd.append('description', description);
    if (file) fd.append('image', file);
    try {
      const url = editingId ? `${API}/products/${editingId}/` : `${API}/products/`;
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, { method, body: fd });
      if (!res.ok) throw new Error(await res.text());
      alert(editingId ? 'Product updated!' : 'Product published with image!');
      resetForm();
      load(); setTab('PRODUCTS');
    } catch (err: any) { alert('Failed: ' + err.message.slice(0, 200)); }
    setUploading(false);
  };

  const inputCls = "w-full bg-white border border-zinc-200 rounded-full px-4 py-3 text-sm outline-none focus:border-black";
  const tabCls = (t: string) => tab === t ? "bg-white text-black px-4 py-1.5 rounded-full font-bold text-sm" : "text-white/70 px-4 py-1.5 font-bold text-sm";

  return (
    <div className="min-h-screen bg-[#fafaf9] text-sm">
      <div className="bg-[#0a2e1a] px-3 py-2.5 flex gap-1 overflow-x-auto sticky top-0">
        <button onClick={() => setTab('OVERVIEW')} className={tabCls('OVERVIEW')}>OVERVIEW</button>
        <button onClick={() => setTab('PRODUCTS')} className={tabCls('PRODUCTS')}>PRODUCTS</button>
        <button onClick={() => setTab('ORDERS')} className={tabCls('ORDERS')}>ORDERS</button>
        <button onClick={() => { resetForm(); setTab('ADD'); }} className={tabCls('ADD')}>ADD</button>
      </div>
      <div className="max-w-3xl mx-auto p-4">
        {tab === 'OVERVIEW' && (
          <div>
            <h1 className="text-2xl font-black">Good morning, Admin 🌿</h1>
            <div className="grid grid-cols-2 gap-3 mt-5">
              <div className="bg-white rounded-2xl p-4"><p className="text-zinc-400 text-xs">TOTAL SALES</p><p className="text-xl font-black mt-1">₦0</p></div>
              <div className="bg-white rounded-2xl p-4"><p className="text-zinc-400 text-xs">ORDERS</p><p className="text-xl font-black mt-1">{orders.length}</p></div>
              <div className="bg-white rounded-2xl p-4"><p className="text-zinc-400 text-xs">PRODUCTS</p><p className="text-xl font-black mt-1">{products.length}</p></div>
              <div className="bg-[#14532d] text-white rounded-2xl p-4"><p className="text-xs">STATUS</p><p className="text-lg font-black mt-1">Live & Healthy ✅</p></div>
            </div>
          </div>
        )}
        {tab === 'PRODUCTS' && (
          <div className="space-y-2.5">
            <h1 className="text-xl font-black">Products ({products.length})</h1>
            {products.map(p => (
              <div key={p.id} className="bg-white p-3 rounded-2xl border flex gap-3 items-center">
                <img src={getImage(p)} className="w-14 h-14 rounded-xl object-cover bg-zinc-100" alt="" />
                <div className="flex-1 min-w-0"><p className="font-bold truncate">{p.name}</p><p className="text-xs text-zinc-500">₦{Number(p.price).toLocaleString()}</p></div>
                <button onClick={() => startEdit(p)} className="text-green-700 font-bold text-sm">Edit</button>
                <button onClick={async () => { if (confirm('Delete?')) { await fetch(`${API}/products/${p.id}/`, { method: 'DELETE' }); load(); } }} className="text-red-500 text-sm">Delete</button>
              </div>
            ))}
          </div>
        )}
        {tab === 'ORDERS' && (
          <div className="bg-white rounded-2xl p-5">
            <h1 className="text-xl font-black">Orders • Admin Inbox</h1>
            {orders.length === 0 && <p className="mt-4 text-zinc-400">No orders yet</p>}
            {orders.map((o: any) => <div key={o.id} className="border-t py-3"><p className="font-bold">Order #{o.id} - ₦{Number(o.total).toLocaleString()}</p><p>{o.name || o.full_name} • {o.phone}</p><p className="text-zinc-500">{o.address}</p></div>)}
          </div>
        )}
        {tab === 'ADD' && (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 space-y-3">
            <h1 className="text-2xl font-black">{editingId ? 'Edit Product' : 'Add New Product'}</h1>
            <input required placeholder="Product Name e.g. Moringa Powder" className={inputCls} value={name} onChange={e => setName(e.target.value)} />
            <input required type="number" placeholder="Price ₦" className={inputCls} value={price} onChange={e => setPrice(e.target.value)} />
            <textarea required placeholder="Full Description - benefits, how to use..." rows={4} className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-3 text-sm outline-none" value={description} onChange={e => setDescription(e.target.value)} />
            <label className="block border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer">
              <span className="border px-3 py-1">{file ? `✅ ${file.name}` : 'Choose File'}</span>
              <span className="ml-2 text-zinc-500">{file ? '' : editingId ? 'Keep current image' : 'No file chosen'}</span>
              <span className="block text-xs text-zinc-400 mt-2">Upload clear product image (JPG/PNG)</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
            {preview && <img src={preview} className="w-full h-52 object-cover rounded-2xl" alt="preview" />}
            <button disabled={uploading} className="w-full bg-[#14532d] text-white rounded-full py-3 font-bold">{uploading ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Product 🌿'}</button>
            {editingId && <button type="button" onClick={() => { resetForm(); setTab('PRODUCTS'); }} className="w-full py-2 font-bold text-zinc-500">Cancel Edit</button>}
          </form>
        )}
      </div>
    </div>
  );
}
