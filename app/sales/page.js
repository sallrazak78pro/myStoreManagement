"use client";
import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "@/app/components/Sidebar";
import ProductSelection from "@/app/components/ProductSelection";
import { 
  ShoppingBag, 
  Loader2, 
  Plus, 
  Minus, 
  X, 
  CreditCard, 
  Edit2, 
  Package,
  TrendingUp
} from "lucide-react";

export default function SalesPage() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [view, setView] = useState("pos"); 
  const [editingSaleId, setEditingSaleId] = useState(null);

  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(getTodayStr());
  const [endDate, setEndDate] = useState(getTodayStr());

  const extractShopId = useCallback((userData) => {
    const rawShop = userData?.shops?.[0];
    if (!rawShop) return null;
    return typeof rawShop === 'object' ? rawShop._id || rawShop.id : rawShop;
  }, []);

  const fetchProducts = useCallback(async (shopId) => {
    if (!shopId) return;
    try {
      const res = await fetch("/api/products", { headers: { "x-shop-id": shopId } });
      if (res.ok) setProducts(await res.json());
    } catch (e) { console.error("Erreur produits", e); }
  }, []);

  const fetchRecentSales = useCallback(async (shopId) => {
    if (!shopId) return;
    try {
      const res = await fetch(`/api/sales?shopId=${shopId}&startDate=${startDate}&endDate=${endDate}`);
      if (res.ok) setRecentSales(await res.json());
    } catch (e) { console.error("Erreur historique", e); }
  }, [startDate, endDate]);

  useEffect(() => {
    const data = localStorage.getItem("user");
    if (data) {
      const parsedUser = JSON.parse(data);
      setUser(parsedUser);
      const shopId = extractShopId(parsedUser);
      if (shopId) {
        setLoading(true);
        Promise.all([fetchProducts(shopId), fetchRecentSales(shopId)])
          .finally(() => setLoading(false));
      }
    }
  }, [startDate, endDate, extractShopId, fetchProducts, fetchRecentSales]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) return prev.map(item => item._id === product._id ? { ...item, qty: (parseFloat(item.qty) || 0) + 1 } : item);
      return [...prev, { ...product, qty: 1, customPrice: product.sellingPrice }];
    });
    if (view !== "pos") setView("pos");
  };

  const updatePrice = (id, newPrice) => setCart(prev => prev.map(item => item._id === id ? { ...item, customPrice: newPrice } : item));
  const updateQty = (id, value) => setCart(prev => prev.map(item => item._id === id ? { ...item, qty: value } : item));
  const adjustQty = (id, delta) => setCart(prev => prev.map(item => item._id === id ? { ...item, qty: Math.max(0.01, (parseFloat(item.qty) || 0) + delta) } : item));
  const removeFromCart = (id) => setCart(prev => prev.filter(item => item._id !== id));

  const handleFinalizeSale = async () => {
    if (cart.length === 0) return;
    const shopId = extractShopId(user);
    const userId = user?._id || user?.id;
    if (!shopId || !userId) return alert("Session expirée.");

    setIsProcessing(true);
    try {
      const method = editingSaleId ? "PUT" : "POST";
      const res = await fetch("/api/sales", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          saleId: editingSaleId,
          items: cart.map(i => ({ 
            productId: i._id, 
            name: i.name, 
            quantity: parseFloat(i.qty), 
            price: parseFloat(i.customPrice) 
          })),
          totalAmount: totalCart,
          userId,
          shopId
        })
      });

      if (res.ok) {
        setCart([]); 
        setEditingSaleId(null);
        await Promise.all([fetchProducts(shopId), fetchRecentSales(shopId)]);
        setView("history");
      } else {
        const err = await res.json();
        alert(err.error || "Erreur lors de la transaction");
      }
    } finally { setIsProcessing(false); }
  };

  const startEdit = (sale) => {
    setEditingSaleId(sale._id);
    setCart(sale.items.map(item => ({
      _id: item.productId,
      name: item.name,
      qty: item.quantity,
      customPrice: item.price
    })));
    setView("pos");
  };

  const totalCart = cart.reduce((acc, item) => acc + ((parseFloat(item.customPrice) || 0) * (parseFloat(item.qty) || 0)), 0);
  const totalHistoryAmount = recentSales.reduce((acc, sale) => acc + (sale.totalAmount || 0), 0);

  return (
    <div className="flex min-h-screen bg-white font-sans text-black overflow-hidden select-none">
      <Sidebar shopName="Ventes Pro" />
      <main className="flex-1 lg:pl-72 flex h-screen overflow-hidden">
        
        <div className="flex-1 flex flex-col border-r border-slate-100 bg-slate-50/20">
          <div className="flex bg-white border-b border-slate-100 shrink-0">
            <button onClick={() => setView("pos")} className={`flex-1 py-5 font-black uppercase italic text-[10px] tracking-[0.2em] transition-all ${view === 'pos' ? 'bg-black text-white shadow-inner' : 'text-slate-400 hover:text-black'}`}>Caisse</button>
            <button onClick={() => setView("history")} className={`flex-1 py-5 font-black uppercase italic text-[10px] tracking-[0.2em] transition-all ${view === 'history' ? 'bg-black text-white shadow-inner' : 'text-slate-400 hover:text-black'}`}>Historique</button>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col">
            {view === "pos" ? (
              <ProductSelection products={products} onSelect={addToCart} loading={loading} searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
            ) : (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="bg-white border-b border-slate-100 p-4 flex flex-wrap gap-4 items-center justify-center shrink-0">
                  <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[9px] font-black uppercase italic text-slate-400">Du</span>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent border-none text-[10px] font-black focus:ring-0 p-0 outline-none" />
                    <span className="text-[9px] font-black uppercase italic text-slate-400 ml-2">Au</span>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent border-none text-[10px] font-black focus:ring-0 p-0 outline-none" />
                  </div>
                  <button onClick={() => {setStartDate(getTodayStr()); setEndDate(getTodayStr());}} className="px-6 py-2 bg-black text-white rounded-2xl text-[9px] font-black uppercase italic tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-black/20">Aujourd'hui</button>
                </div>

                <div className="bg-white px-8 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                      <TrendingUp size={16} />
                    </div>
                    <div>
                      <p className="text-[8px] font-black uppercase text-slate-400 tracking-[0.1em] leading-none mb-1">Total Période</p>
                      <p className="text-lg font-black italic tracking-tighter text-black">
                        {totalHistoryAmount.toLocaleString()} <span className="text-[10px] ml-0.5">CFA</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] font-black uppercase text-slate-400 tracking-[0.1em] leading-none mb-1">Transactions</p>
                    <p className="text-sm font-black italic text-black">{recentSales.length}</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto bg-slate-50 p-6 scrollbar-thin scrollbar-thumb-slate-200">
                  <div className="flex flex-wrap justify-center gap-6">
                    {recentSales.map((sale) => (
                      <div key={sale._id} className="bg-white p-5 rounded-[2.5rem] border border-slate-100 flex flex-col gap-3 w-[220px] h-[380px] shrink-0 group transition-all hover:scale-[1.02] shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_35px_-10px_rgba(0,0,0,0.15)]">
                        <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                          <div className="overflow-hidden">
                            <p className="font-black text-[8px] uppercase italic text-slate-400 leading-none mb-1">
                              {new Date(sale.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              <span className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity"> - {new Date(sale.date).toLocaleDateString()}</span>
                            </p>
                            <p className="font-black text-sm italic tracking-tighter truncate text-black">
                              {sale.totalAmount.toLocaleString()} <span className="text-[8px]">CFA</span>
                            </p>
                          </div>
                          <button onClick={() => startEdit(sale)} className="p-2.5 bg-black text-white rounded-xl shadow-xl shadow-black/20 hover:bg-indigo-600 transition-all"><Edit2 size={12} /></button>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-none">
                          {sale.items.map((item, idx) => (
                            <div key={idx} className="bg-slate-50/50 p-2.5 rounded-2xl flex flex-col gap-1 border border-slate-100 shadow-sm">
                              <div className="flex justify-between items-center">
                                <span className="bg-black text-white text-[7px] font-black px-1.5 py-0.5 rounded-md">x{item.quantity}</span>
                                <span className="text-[7px] font-black text-slate-400 italic">{item.price}</span>
                              </div>
                              <span className="font-bold text-[9px] uppercase italic leading-tight text-slate-700 line-clamp-2">{item.name}</span>
                            </div>
                          ))}
                        </div>
                        <div className="text-center pt-2 border-t border-slate-50">
                          <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest italic">{sale.items.length} produit(s)</span>
                        </div>
                      </div>
                    ))}
                    {recentSales.length === 0 && !loading && (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-300 gap-4 w-full">
                        <Package size={64} strokeWidth={1} />
                        <span className="font-black uppercase italic text-[11px] tracking-[0.4em]">Aucune transaction</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="w-[360px] bg-white flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.1)] z-10 shrink-0 border-l border-slate-100">
          <div className="p-8 border-b border-slate-100 bg-white shrink-0 flex justify-between items-center">
            <h2 className="text-xs font-black italic uppercase flex items-center gap-2 tracking-tighter">
              <ShoppingBag size={20} /> {editingSaleId ? "Modification" : "Panier client"}
            </h2>
            <button onClick={() => {setCart([]); setEditingSaleId(null);}} className="text-[9px] font-black text-red-500 uppercase hover:underline tracking-widest">Vider</button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30 scrollbar-none">
            {cart.map(item => (
              <div key={item._id} className="bg-white p-5 rounded-[2.5rem] border border-slate-100 shadow-[0_4px_15px_-3px_rgba(0,0,0,0.05)] animate-in fade-in slide-in-from-right-4">
                <div className="flex justify-between items-start mb-4">
                  <span className="font-black uppercase italic text-[11px] leading-tight w-4/5 line-clamp-2 tracking-tighter">{item.name}</span>
                  <button onClick={() => removeFromCart(item._id)} className="text-slate-300 hover:text-red-500 transition-colors"><X size={18} /></button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-[1.2] flex items-center bg-slate-100 rounded-2xl px-2 py-1.5">
                    <button onClick={() => adjustQty(item._id, -1)} className="p-1.5 text-slate-400 hover:text-black"><Minus size={14}/></button>
                    <input type="number" className="w-full bg-transparent border-none py-1 text-center font-black text-xs focus:ring-0 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" value={item.qty} onChange={(e) => updateQty(item._id, e.target.value)} />
                    <button onClick={() => adjustQty(item._id, 1)} className="p-1.5 text-slate-400 hover:text-black"><Plus size={14}/></button>
                  </div>
                  <div className="flex-1">
                    <input type="number" className="w-full bg-slate-100 border-none rounded-2xl py-2.5 px-4 text-right font-black text-xs outline-none ring-black/10 focus:ring-2 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" value={item.customPrice} onChange={(e) => updatePrice(item._id, e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-8 bg-white border-t border-slate-100 shrink-0 shadow-[0_-20px_40px_rgba(0,0,0,0.03)]">
            <div className="flex justify-between items-center mb-8">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Net</span>
              <span className="text-3xl font-black italic tracking-tighter">{totalCart.toLocaleString()} <span className="text-[11px] ml-1">CFA</span></span>
            </div>
            <button 
              onClick={handleFinalizeSale} 
              disabled={cart.length === 0 || isProcessing} 
              className={`w-full py-6 rounded-[2.5rem] font-black italic uppercase text-[12px] tracking-[0.2em] shadow-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-20 ${editingSaleId ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-black text-white shadow-black/30'}`}
            >
              {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <><CreditCard size={20}/> {editingSaleId ? "Mettre à jour" : "Valider la vente"}</>}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}