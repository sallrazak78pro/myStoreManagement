"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/app/components/Sidebar";
import { 
  Plus, Minus, X, Truck, Loader2, Search, PackagePlus, 
  Package, PlusCircle, Ship, CheckCircle2, TruckIcon, 
  Edit3, Trash2, ArrowLeft, Save, Globe
} from "lucide-react";

export default function OrdersPage() {
  const [user, setUser] = useState(null);
  const [shopId, setShopId] = useState(null); 
  const [products, setProducts] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [ordersHistory, setOrdersHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState("new");

  // États du formulaire
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [supplier, setSupplier] = useState("");
  const [expectedDate, setExpectedDate] = useState("");
  const [currency, setCurrency] = useState("CFA");
  const [exchangeRate, setExchangeRate] = useState(1);
  const [shippingFees, setShippingFees] = useState(0);

  useEffect(() => {
    const data = localStorage.getItem("user");
    if (data) {
      try {
        const parsedUser = JSON.parse(data);
        setUser(parsedUser);
        const rawShop = parsedUser.shops?.[0];
        // Récupération de l'ID selon les instructions de personnalisation
        const extractedShopId = (typeof rawShop === 'object' && rawShop !== null) ? rawShop._id : rawShop;

        if (extractedShopId) {
          setShopId(extractedShopId);
          fetchProducts(extractedShopId);
          fetchOrders(extractedShopId);
        }
      } catch (e) { console.error("Erreur parsing user:", e); }
    }
  }, []);

  const fetchProducts = async (id) => {
    try {
      const res = await fetch(`/api/products`, { headers: { "x-shop-id": id } });
      if (res.ok) {
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      }
    } catch (e) { console.error(e); }
  };

  const fetchOrders = async (id) => {
    try {
      const res = await fetch(`/api/orders?shopId=${id}`);
      if (res.ok) {
        const data = await res.json();
        setOrdersHistory(Array.isArray(data) ? data : []);
      }
    } catch (e) { console.error(e); }
  };

  const getObjectId = (obj) => {
    if (!obj) return null;
    return obj._id || obj.id || (typeof obj === 'string' ? obj : null);
  };

  const addToOrder = (product) => {
    const pid = getObjectId(product);
    const existing = orderItems.find(item => item.productId === pid);
    if (existing) {
      updateItem(pid, 'orderQty', (parseInt(existing.orderQty) || 0) + 1);
    } else {
      setOrderItems([...orderItems, { 
        productId: pid,
        name: product.name,
        code: product.category || "ART",
        orderQty: 1, 
        orderCostPrice: product.costPrice || 0 
      }]);
    }
  };

  const updateItem = (id, field, value) => {
    setOrderItems(orderItems.map(item => (item.productId === id) ? { ...item, [field]: value } : item));
  };

  // Logique de conversion robuste
  const safeRate = parseFloat(exchangeRate) || 1;
  const subtotalCFA = orderItems.reduce((acc, item) => {
    const qty = parseFloat(item.orderQty) || 0;
    const price = parseFloat(item.orderCostPrice) || 0;
    return acc + (price * safeRate * qty);
  }, 0);
  
  const totalOrderCFA = subtotalCFA + (parseFloat(shippingFees) || 0);

  const resetForm = () => {
    setOrderItems([]);
    setSupplier("");
    setShippingFees(0);
    setExpectedDate("");
    setCurrency("CFA");
    setExchangeRate(1);
    setEditingOrderId(null);
  };

  const handleSaveOrder = async () => {
    if (!shopId || orderItems.length === 0 || !supplier) return;
    setIsProcessing(true);
    
    const orderData = {
      shopId,
      supplier,
      expectedDate,
      currency,
      exchangeRate: safeRate,
      shippingFees: parseFloat(shippingFees) || 0,
      totalAmountCFA: totalOrderCFA,
      items: orderItems.map(item => ({
        productId: item.productId,
        quantity: parseInt(item.orderQty) || 0,
        unitPriceCurrency: parseFloat(item.orderCostPrice) || 0
      }))
    };

    try {
      const method = editingOrderId ? "PUT" : "POST";
      const payload = editingOrderId ? { ...orderData, orderId: editingOrderId, isUpdateDetails: true } : orderData;
      
      const res = await fetch("/api/orders", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        resetForm();
        await fetchOrders(shopId);
        setActiveTab("tracking");
      }
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteOrder = async (orderId) => {
    if (!confirm("Voulez-vous vraiment supprimer cette commande ?")) return;
    try {
      const res = await fetch(`/api/orders?orderId=${orderId}`, { method: "DELETE" });
      if (res.ok) fetchOrders(shopId);
    } catch (e) { console.error(e); }
  };

  const startEditing = (order) => {
    setEditingOrderId(getObjectId(order));
    setSupplier(order.supplier || "");
    setExpectedDate(order.expectedDate ? order.expectedDate.split('T')[0] : "");
    setCurrency(order.currency || "CFA");
    setExchangeRate(order.exchangeRate || 1);
    setShippingFees(order.shippingFees || 0);
    
    const items = order.items.map(it => ({
      productId: getObjectId(it.productId),
      name: it.productId?.name || "Produit supprimé",
      code: it.productId?.category || "ART",
      orderQty: it.quantity,
      orderCostPrice: it.unitPriceCurrency
    }));
    
    setOrderItems(items);
    setActiveTab("new");
  };

  const receiveOrder = async (orderId) => {
    if(!confirm("Voulez-vous valider la réception et mettre à jour les stocks ?")) return;
    setIsProcessing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: "LIVRE" }) 
      });
      if (res.ok) {
        await fetchOrders(shopId);
        await fetchProducts(shopId);
      }
    } finally { setIsProcessing(false); }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 overflow-hidden select-none font-sans">
      <Sidebar shopName={user?.shops?.[0]?.name || "BOUTIQUE"} />
      
      <main className="flex-1 lg:pl-72 flex flex-col h-screen overflow-hidden">
        {/* En-tête de navigation */}
        <header className="bg-white border-b border-slate-200 px-4 py-2 shrink-0 flex justify-between items-center z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-950 rounded flex items-center justify-center text-white"><Truck size={16} /></div>
            <h1 className="text-xs font-black uppercase tracking-tighter italic">Logistique & Import</h1>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button onClick={() => { setActiveTab("new"); resetForm(); }} className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'new' && !editingOrderId ? 'bg-white shadow-sm text-slate-950' : 'text-slate-400'}`}>Nouveau</button>
            <button onClick={() => setActiveTab("tracking")} className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'tracking' ? 'bg-white shadow-sm text-slate-950' : 'text-slate-400'}`}>Suivi Transit</button>
          </div>
        </header>

        {activeTab === "new" ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Colonne Gauche: Produits */}
            <div className="w-[280px] border-r border-slate-200 bg-white flex flex-col shrink-0">
              <div className="p-3 border-b border-slate-100">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
                  <input 
                    type="text" 
                    placeholder="Rechercher..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-8 pr-2 font-bold text-[11px] uppercase outline-none text-black placeholder:text-slate-300" 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)} 
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-none">
                {products.filter(p => p.name?.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
                  <button key={getObjectId(p)} onClick={() => addToOrder(p)} className="w-full group bg-white hover:bg-slate-50 p-2.5 rounded-xl transition-all flex items-center gap-3 text-left border border-transparent hover:border-slate-100">
                    <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 group-hover:bg-slate-950 group-hover:text-white transition-all shrink-0"><Package size={16} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-[10px] uppercase truncate mb-0.5">{p.name}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase">Stock: {p.stock || 0}</p>
                    </div>
                    <PlusCircle size={14} className="text-slate-200 group-hover:text-slate-950" />
                  </button>
                ))}
              </div>
            </div>

            {/* Zone Centrale: Formulaire */}
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">
              {/* Entête Formulaire */}
              <div className="bg-white border-b border-slate-200 px-4 py-3 shrink-0 flex items-center gap-4 shadow-sm">
                {editingOrderId && <button onClick={() => {setActiveTab("tracking"); resetForm();}} className="p-2.5 bg-slate-950 text-white rounded-xl active:scale-90"><ArrowLeft size={16} /></button>}
                <div className="flex-1">
                  <label className="text-[8px] font-black uppercase text-slate-400 block mb-1 ml-1">Fournisseur</label>
                  <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 font-black text-[12px] uppercase outline-none text-black focus:ring-2 ring-slate-200" value={supplier} placeholder="NOM DU FOURNISSEUR" onChange={(e) => setSupplier(e.target.value)} />
                </div>
                <div className="w-[180px] shrink-0">
                  <label className="text-[8px] font-black uppercase text-slate-400 block mb-1 ml-1">Devise & Taux</label>
                  <div className="flex border border-slate-200 rounded-lg overflow-hidden font-black text-[12px]">
                    <select className="bg-slate-100 px-2 outline-none border-r border-slate-200 text-slate-950 text-[11px]" value={currency} onChange={(e) => { setCurrency(e.target.value); if(e.target.value === "CFA") setExchangeRate(1); }}>
                      <option value="CFA">CFA</option><option value="AED">AED</option><option value="USD">USD</option><option value="CNY">CNY</option>
                    </select>
                    <input type="number" className="w-full px-2 py-2 outline-none bg-slate-50 text-right text-black" value={exchangeRate} disabled={currency === "CFA"} onChange={(e) => setExchangeRate(e.target.value)} />
                  </div>
                </div>
                <div className="w-[120px] shrink-0">
                  <label className="text-[8px] font-black uppercase text-slate-400 block mb-1 ml-1">Fret (CFA)</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 font-black text-[12px] outline-none text-right text-black" value={shippingFees} onChange={(e) => setShippingFees(e.target.value)} />
                </div>
                <div className="w-[140px] shrink-0">
                  <label className="text-[8px] font-black uppercase text-slate-400 block mb-1 ml-1">Date Prévue</label>
                  <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 font-black text-[12px] outline-none text-black" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
                </div>
              </div>

              {/* Table des items avec conversion */}
              <div className="flex-1 p-4 overflow-hidden">
                <div className="h-full bg-white rounded-2xl border border-slate-200 flex flex-col shadow-sm overflow-hidden">
                  <div className="flex-1 overflow-auto p-3 scrollbar-none">
                    {orderItems.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center opacity-20">
                        <PackagePlus size={48} className="mb-2" />
                        <span className="font-black uppercase text-[10px]">Aucun article sélectionné</span>
                      </div>
                    ) : (
                      <table className="w-full text-left border-separate border-spacing-y-1.5">
                        <thead className="sticky top-0 bg-white z-10 text-[9px] font-black uppercase text-slate-400">
                          <tr>
                            <th className="p-2">Désignation</th>
                            <th className="text-center">Quantité</th>
                            <th className="text-right p-2">PU ({currency})</th>
                            {currency !== "CFA" && (
                              <th className="text-right p-2 text-blue-600 italic">Prix Revient (CFA)</th>
                            )}
                            <th className="text-right pr-6 text-slate-900">Total (CFA)</th>
                            <th className="w-10"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {orderItems.map(item => {
                            const unitPriceCFA = (parseFloat(item.orderCostPrice) || 0) * safeRate;
                            const lineTotalCFA = unitPriceCFA * (item.orderQty || 0);

                            return (
                              <tr key={item.productId} className="hover:bg-slate-50/50 group transition-colors">
                                <td className="p-2 font-black text-[11px] uppercase italic text-slate-900 leading-tight">
                                  {item.name}
                                </td>
                                <td>
                                  <div className="flex items-center justify-between bg-slate-100 rounded-xl h-10 w-28 mx-auto font-black px-1 border border-slate-200">
                                    <button onClick={() => updateItem(item.productId, 'orderQty', Math.max(0, (parseInt(item.orderQty)||0)-1))} className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm active:scale-90"><Minus size={10}/></button>
                                    <input type="number" className="w-15 text-center bg-transparent outline-none text-[12px] text-black" value={item.orderQty} onChange={(e) => updateItem(item.productId, 'orderQty', parseInt(e.target.value) || 0)} />
                                    <button onClick={() => updateItem(item.productId, 'orderQty', (parseInt(item.orderQty)||0)+1)} className="w-7 h-7 bg-white rounded-lg flex items-center justify-center shadow-sm active:scale-90"><Plus size={10}/></button>
                                  </div>
                                </td>
                                <td className="p-2 text-right">
                                  <input type="number" className="w-15 text-center bg-slate-50 rounded px-2 py-1 font-black text-black outline-none border border-transparent focus:border-slate-200 transition-all text-[12px]" value={item.orderCostPrice} onChange={(e) => updateItem(item.productId, 'orderCostPrice', e.target.value)} />
                                </td>
                                {currency !== "CFA" && (
                                  <td className="p-2 text-right">
                                    <div className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block">
                                      {Math.round(unitPriceCFA).toLocaleString()}
                                    </div>
                                  </td>
                                )}
                                <td className="text-right font-black text-[14px] pr-6 italic text-slate-950">
                                  {Math.round(lineTotalCFA).toLocaleString()}
                                </td>
                                <td>
                                  <button onClick={() => setOrderItems(orderItems.filter(i => i.productId !== item.productId))} className="text-slate-300 hover:text-red-500 transition-colors">
                                    <X size={16}/>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>

                  {/* Pied de page Totaux */}
                  <div className="bg-slate-950 text-white p-5 flex justify-between items-center shrink-0">
                    <div className="flex gap-10">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase opacity-40 mb-1">Articles</span>
                        <span className="text-xl font-black italic">{orderItems.length}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase opacity-40 mb-1">Total Commande (CFA)</span>
                        <span className="text-3xl font-black italic tracking-tighter">
                          {Math.round(totalOrderCFA).toLocaleString()} 
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={handleSaveOrder} 
                      disabled={isProcessing || orderItems.length === 0 || !supplier} 
                      className="px-10 py-4 bg-white text-slate-950 rounded-xl text-[11px] font-black uppercase italic active:scale-95 shadow-xl flex items-center gap-3 disabled:opacity-50 disabled:active:scale-100"
                    >
                      {isProcessing ? (
                        <Loader2 className="animate-spin" size={20}/>
                      ) : (
                        editingOrderId ? <><Save size={18}/> Enregistrer</> : <><TruckIcon size={18}/> Valider l'expédition</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Journal de Suivi Transit */
          <div className="flex-1 p-6 overflow-y-auto bg-slate-50/30 scrollbar-none">
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex justify-between items-end border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-black uppercase italic text-slate-950">Journal Transit</h2>
                <div className="bg-orange-500 text-white px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest">
                  En cours: {ordersHistory.filter(o => o.status === 'EN_ATTENTE').length}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
                {ordersHistory.map(order => (
                  <div key={getObjectId(order)} className={`bg-white border rounded-[32px] p-6 shadow-sm transition-all relative overflow-hidden ${order.status === 'LIVRE' ? 'opacity-60 grayscale border-slate-200' : 'border-slate-300 ring-4 ring-slate-100'}`}>
                    
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex gap-4 items-center min-w-0">
                        <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center ${order.status === 'LIVRE' ? 'bg-slate-100 text-slate-400' : 'bg-orange-500 text-white shadow-lg'}`}>
                          <Ship size={24} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-black text-lg uppercase italic leading-none mb-1 truncate text-slate-950">
                            {order.supplier}
                          </h3>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase italic">
                            <span>Prévu le: {order.expectedDate ? new Date(order.expectedDate).toLocaleDateString() : 'N/C'}</span>
                            {order.currency !== "CFA" && (
                              <span className="flex items-center gap-1 bg-slate-100 px-1.5 rounded text-slate-600">
                                <Globe size={10}/> {order.currency}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {order.status === 'EN_ATTENTE' && (
                        <div className="flex gap-2 shrink-0">
                          <button onClick={() => startEditing(order)} className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-600 rounded-2xl hover:bg-slate-950 hover:text-white transition-all shadow-sm border border-slate-200 active:scale-90"><Edit3 size={16} /></button>
                          <button onClick={() => deleteOrder(getObjectId(order))} className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100 active:scale-90"><Trash2 size={16} /></button>
                        </div>
                      )}
                    </div>

                    <div className="bg-slate-50 rounded-[24px] p-4 border border-slate-100 mb-6">
                      <div className="max-h-28 overflow-y-auto mb-4 space-y-2 pr-1 scrollbar-none">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-[10px] font-bold uppercase italic border-b border-slate-100 pb-1.5">
                            <span className="text-slate-500 truncate mr-4 italic">
                              {item.productId?.name || "Produit Inconnu"}
                            </span>
                            <span className="text-slate-950 font-black shrink-0 bg-white px-2 py-0.5 rounded border border-slate-200">
                              x{item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-3 border-t border-slate-200 flex justify-between items-end">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black text-slate-400 uppercase">Valeur totale</span>
                          <span className="text-2xl font-black italic text-slate-950">
                            {(order.totalAmountCFA || 0).toLocaleString()}
                            <span className="text-[10px] font-normal not-italic ml-1 text-slate-400 font-sans">CFA</span>
                          </span>
                        </div>
                        {order.currency !== "CFA" && (
                          <div className="text-right">
                             <p className="text-[8px] font-black text-slate-400 uppercase leading-tight">Taux Appliqué</p>
                             <p className="text-[10px] font-black text-blue-600">1 {order.currency} = {order.exchangeRate} CFA</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {order.status === "EN_ATTENTE" ? (
                      <button 
                        disabled={isProcessing} 
                        onClick={() => receiveOrder(getObjectId(order))} 
                        className="w-full bg-slate-950 text-white py-4 rounded-2xl text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-800 flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] transition-all"
                      >
                        {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <><CheckCircle2 size={20} /> Valider la Réception</>}
                      </button>
                    ) : (
                      <div className="w-full py-4 rounded-2xl text-[10px] font-black uppercase italic text-green-600 bg-green-50 border border-green-100 flex items-center justify-center gap-3">
                        <CheckCircle2 size={20} /> Entré en stock
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}