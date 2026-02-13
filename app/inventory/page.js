"use client";
import { useState, useEffect } from "react";
import Sidebar from "@/app/components/Sidebar"; 
import { Plus, X, Trash2, Search, Loader2, Edit3 } from "lucide-react";

export default function InventoryPage() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "", stock: "", costPrice: "", sellingPrice: "", category: ""
  });

  useEffect(() => {
    const data = localStorage.getItem("user");
    if (data) {
      const parsedUser = JSON.parse(data);
      setUser(parsedUser);
      const shopId = extractShopId(parsedUser);
      if (shopId) fetchProducts(shopId);
    }
  }, []);

  const extractShopId = (userData) => {
    const rawShop = userData?.shops?.[0];
    if (!rawShop) return null;
    // Utilisation de la logique mémorisée pour l'ID
    return typeof rawShop === 'object' ? (rawShop._id || rawShop.id) : rawShop;
  };

  const fetchProducts = async (shopId) => {
    setLoading(true);
    try {
      const res = await fetch("/api/products", {
        headers: { "x-shop-id": shopId }
      });
      if (res.ok) setProducts(await res.json());
    } finally {
      setLoading(false);
    }
  };

  // Calcul du montant total de tout le stock
  const calculateTotalInventoryValue = () => {
    return products.reduce((acc, p) => acc + (Number(p.costPrice || 0) * Number(p.stock || 0)), 0);
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        stock: product.stock,
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        category: product.category || ""
      });
    } else {
      setEditingProduct(null);
      setFormData({ name: "", stock: "", costPrice: "", sellingPrice: "", category: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const shopId = extractShopId(user);
    const userId = user?._id || user?.id;
    if (!shopId || !userId) return alert("Session expirée.");

    const url = editingProduct ? `/api/products/${editingProduct._id}` : "/api/products";
    const method = editingProduct ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          stock: Number(formData.stock),
          costPrice: Number(formData.costPrice),
          sellingPrice: Number(formData.sellingPrice),
          userId,
          shopId
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchProducts(shopId);
      } else {
        const errorData = await res.json();
        alert("Erreur : " + errorData.error);
      }
    } catch (err) {
      alert("Erreur réseau.");
    }
  };

  const handleDelete = async (product) => {
    if (product.hasSales || product.salesCount > 0) {
      alert("⚠️ Impossible : Ce produit a un historique de ventes.");
      return;
    }
    if (!confirm(`Supprimer définitivement : ${product.name} ?`)) return;

    try {
      const res = await fetch(`/api/products/${product._id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(products.filter(p => p._id !== product._id));
      } else {
        const err = await res.json();
        alert(err.error || "Erreur lors de la suppression");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-white font-sans text-slate-900">
      <Sidebar shopName="GESTION STOCK" />
      
      <main className="flex-1 lg:pl-72 flex flex-col h-screen overflow-hidden">
        <header className="p-6 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase text-black">Inventaire.</h1>
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mt-1">
              VALEUR TOTALE : {calculateTotalInventoryValue().toLocaleString()} CFA
            </p>
          </div>

          <div className="flex gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
              <input 
                type="text" 
                placeholder="RECHERCHER..." 
                className="bg-slate-50 rounded-xl py-3 pl-10 pr-4 font-black uppercase text-[10px] w-64 focus:ring-2 ring-black outline-none text-black"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => openModal()}
              className="bg-black text-white px-6 py-3 rounded-xl font-black italic text-xs flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200"
            >
              <Plus size={16} strokeWidth={3} /> AJOUTER
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 text-black">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 italic text-[9px] font-black text-slate-400 uppercase tracking-widest">
                <tr>
                  <th className="p-4 text-black">Désignation</th>
                  <th className="p-4 text-center text-black">Stock</th>
                  <th className="p-4 text-black">Prix Achat</th>
                  <th className="p-4 text-black">Prix Vente</th>
                  <th className="p-4 text-black text-center">Valeur Totale</th>
                  <th className="p-4 text-right text-black">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan="6" className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-slate-200" /></td></tr>
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan="6" className="p-20 text-center text-slate-400 font-bold italic uppercase text-xs tracking-widest">Aucun produit</td></tr>
                ) : filteredProducts.map((p) => {
                  const lineTotal = (Number(p.costPrice || 0) * Number(p.stock || 0));
                  return (
                    <tr key={p._id} className="hover:bg-slate-50 transition-colors group">
                      <td className="p-4">
                        <p className="font-black text-black uppercase italic text-sm">{p.name}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{p.category || "Standard"}</p>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`font-black text-lg italic ${p.stock <= 5 ? 'text-red-600' : 'text-black'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="p-4 text-sm font-bold text-slate-500 italic">{p.costPrice?.toLocaleString()}</td>
                      <td className="p-4 text-sm font-black text-black italic">{p.sellingPrice?.toLocaleString()} CFA</td>
                      <td className="p-4 text-center">
                         <span className="text-xs font-black bg-slate-100 px-3 py-1 rounded-lg text-black">
                           {lineTotal.toLocaleString()} CFA
                         </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openModal(p)} className="p-2 text-slate-300 hover:text-black transition-colors">
                            <Edit3 size={18}/>
                          </button>
                          <button 
                            onClick={() => handleDelete(p)}
                            className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={18}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-white">
                <h2 className="text-2xl font-black text-black italic uppercase tracking-tighter">
                 {editingProduct ? "Modifier" : "Nouveau Article"}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-black transition-colors"><X size={24}/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Désignation</label>
                <input 
                  required 
                  className="w-full bg-slate-100 p-4 rounded-xl font-black uppercase text-sm border-none focus:ring-2 ring-black text-black outline-none" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Prix Achat</label>
                  <input required type="number" className="w-full bg-slate-100 p-4 rounded-xl font-black text-sm border-none focus:ring-2 ring-black text-black outline-none" value={formData.costPrice} onChange={e => setFormData({...formData, costPrice: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Prix Vente</label>
                  <input required type="number" className="w-full bg-slate-100 p-4 rounded-xl font-black text-sm border-none focus:ring-2 ring-black text-black outline-none" value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Stock</label>
                  <input required type="number" className="w-full bg-slate-100 p-4 rounded-xl font-black text-sm border-none focus:ring-2 ring-black text-black outline-none" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Catégorie</label>
                  <input className="w-full bg-slate-100 p-4 rounded-xl font-black uppercase text-sm border-none focus:ring-2 ring-black text-black outline-none" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
              </div>

              <button type="submit" className="w-full bg-black text-white py-5 rounded-2xl font-black italic uppercase text-sm shadow-xl hover:bg-indigo-600 active:scale-95 transition-all mt-4">
                {editingProduct ? "Mettre à jour" : "Confirmer l'ajout"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}