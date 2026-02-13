"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/app/components/Sidebar";
import { 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle,
  Plus, 
  Trash2, 
  Landmark,
  Banknote,
  History,
  Calendar,
  Loader2,
  AlertCircle,
  Lock,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft
} from "lucide-react";

export default function TreasuryPage() {
  const [user, setUser] = useState(null);
  const [shopId, setShopId] = useState(null);
  
  const [expenses, setExpenses] = useState([]); 
  const [payments, setPayments] = useState([]); // Mouvements de fonds
  const [sales, setSales] = useState([]);       
  const [closures, setClosures] = useState([]); 
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState("entries");
  const [message, setMessage] = useState({ type: '', text: '' });

  // Formulaire Mouvement de Fonds (Versement Entrée ou Sortie)
  const [movementForm, setMovementForm] = useState({
    amount: "", 
    method: "ESPECES", 
    reference: "",
    direction: "IN" // "IN" pour Entrée, "OUT" pour Sortie
  });

  const [outcomeForm, setOutcomeForm] = useState({
    title: "", amount: "", category: "AUTRE", note: ""
  });

  useEffect(() => {
    const data = localStorage.getItem("user");
    if (data) {
      try {
        const parsedUser = JSON.parse(data);
        setUser(parsedUser);
        const rawShop = parsedUser.shops?.[0];
        const extractedShopId = (typeof rawShop === 'object' && rawShop !== null) ? rawShop._id : rawShop;
        if (extractedShopId) {
          setShopId(extractedShopId);
          fetchData(extractedShopId);
        }
      } catch (e) { console.error("Erreur user:", e); }
    }
  }, []);

  const fetchData = async (id) => {
    try {
      const [expRes, payRes, salesRes, closuresRes] = await Promise.all([
        fetch(`/api/expenses?shopId=${id}`),
        fetch(`/api/payments?shopId=${id}`),
        fetch(`/api/sales?shopId=${id}`),
        fetch(`/api/closures?shopId=${id}`)
      ]);
      if (expRes.ok) setExpenses(await expRes.json());
      if (payRes.ok) setPayments(await payRes.json());
      if (salesRes.ok) setSales(await salesRes.json());
      if (closuresRes.ok) {
        const cData = await closuresRes.json();
        setClosures(Array.isArray(cData) ? cData : []);
      }
    } catch (e) { console.error("Erreur fetch:", e); }
  };

  const showFeedback = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = (d) => {
    if(!d) return false;
    const dateStr = typeof d === 'string' ? d : new Date(d).toISOString();
    return dateStr.split('T')[0] === todayStr;
  };

  // --- LOGIQUE CALCULS ---
  const todaySales = sales.filter(s => isToday(s.date || s.createdAt));
  const cashFromSales = todaySales.reduce((a, b) => a + ((b.totalAmount || 0) - (b.creditAmount || 0)), 0);

  const todayMovements = payments.filter(p => isToday(p.date || p.createdAt));
  const moveIn = todayMovements.filter(m => m.direction !== "OUT").reduce((a, b) => a + (b.amount || 0), 0);
  const moveOut = todayMovements.filter(m => m.direction === "OUT").reduce((a, b) => a + (b.amount || 0), 0);

  const todayExp = expenses.filter(e => isToday(e.date || e.createdAt));
  const totalExp = todayExp.reduce((a, b) => a + (b.amount || 0), 0);

  const totalIncome = cashFromSales + moveIn;
  const totalOutcome = totalExp + moveOut;
  const currentBalance = totalIncome - totalOutcome;

  const isAlreadyClosed = closures.some(c => isToday(c.date));

  const handleAddMovement = async (e) => {
    e.preventDefault();
    const userId = user?._id || user?.id;
    if (!shopId || !userId || isProcessing) return;
    setIsProcessing(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId, shopId,
          amount: Number(movementForm.amount),
          method: movementForm.method,
          reference: movementForm.reference.trim(),
          direction: movementForm.direction, // On envoie la direction IN/OUT
          type: 'MOUVEMENT',
          date: new Date()
        })
      });
      if (res.ok) {
        setMovementForm({ amount: "", method: "ESPECES", reference: "", direction: "IN" });
        showFeedback("Mouvement enregistré");
        fetchData(shopId);
      }
    } finally { setIsProcessing(false); }
  };

  const handleAddOutcome = async (e) => {
    e.preventDefault();
    const userId = user?._id || user?.id;
    if (!shopId || !userId || isProcessing) return;
    setIsProcessing(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId, shopId,
          title: outcomeForm.title.trim(),
          amount: Number(outcomeForm.amount),
          category: outcomeForm.category, 
          note: outcomeForm.note.trim(),
          date: new Date()
        })
      });
      if (res.ok) {
        setOutcomeForm({ title: "", amount: "", category: "AUTRE", note: "" });
        showFeedback("Dépense enregistrée");
        fetchData(shopId);
      }
    } finally { setIsProcessing(false); }
  };

  const deleteItem = async (id, type) => {
    if (!confirm("Supprimer cet élément ?")) return;
    try {
      const res = await fetch(type === 'expense' ? `/api/expenses?id=${id}` : `/api/payments?id=${id}`, { method: "DELETE" });
      if (res.ok) { showFeedback("Supprimé"); fetchData(shopId); }
    } catch (e) { console.error(e); }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans select-none overflow-hidden">
      <Sidebar shopName={user?.shops?.[0]?.name || "ADMIN"} />
      
      <main className="flex-1 lg:pl-72 flex flex-col h-screen">
        <header className="bg-white border-b border-slate-200 shrink-0">
          <div className="px-6 py-4 flex justify-between items-center bg-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white bg-slate-900 shadow-lg shadow-slate-200">
                <Wallet size={20} />
              </div>
              <div>
                <h1 className="text-xs font-black uppercase italic tracking-tighter">Trésorerie & Flux</h1>
                <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
                  <Calendar size={10}/> {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex flex-col text-right px-4 border-r border-slate-100">
                <span className="text-[8px] font-black text-slate-400 uppercase">Solde Net du Jour</span>
                <span className={`text-sm font-black italic ${currentBalance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  {currentBalance.toLocaleString()} CFA
                </span>
              </div>
              <button 
                onClick={() => console.log("Clôture...")}
                disabled={isAlreadyClosed}
                className={`h-[40px] px-5 rounded-xl flex items-center gap-2 text-[10px] font-black uppercase transition-all shadow-sm ${isAlreadyClosed ? 'bg-slate-100 text-slate-400' : 'bg-amber-500 text-white hover:bg-amber-600'}`}
              >
                {isAlreadyClosed ? <Lock size={14}/> : <CheckCircle2 size={14}/>}
                {isAlreadyClosed ? "Clôturé" : "Clôturer"}
              </button>
            </div>
          </div>

          <div className="px-6 flex border-t border-slate-50">
            <button onClick={() => setActiveTab("entries")} className={`flex-1 py-3 text-[10px] font-black uppercase border-b-2 transition-all flex items-center justify-center gap-2 ${activeTab === 'entries' ? 'border-emerald-500 text-emerald-600 bg-emerald-50/10' : 'border-transparent text-slate-400'}`}>
              <ArrowUpCircle size={14}/> Entrées d'argent
            </button>
            <button onClick={() => setActiveTab("exits")} className={`flex-1 py-3 text-[10px] font-black uppercase border-b-2 transition-all flex items-center justify-center gap-2 ${activeTab === 'exits' ? 'border-red-500 text-red-600 bg-red-50/10' : 'border-transparent text-slate-400'}`}>
              <ArrowDownCircle size={14}/> Sorties d'argent
            </button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* FORMULAIRE GAUCHE */}
          <aside className="w-[360px] border-r border-slate-200 bg-white p-6 shrink-0 overflow-y-auto">
            {activeTab === 'entries' ? (
              <div className="space-y-6">
                <form onSubmit={handleAddMovement} className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase text-emerald-600 italic flex items-center gap-2">
                    <Banknote size={16}/> Mouvement de Fonds (Entrée)
                  </h3>
                  <div className="space-y-3">
                    {/* Toggle Direction interne au versement */}
                    <div className="flex rounded-lg bg-slate-50 p-1 border border-slate-200">
                       <button type="button" onClick={()=>setMovementForm({...movementForm, direction: 'IN'})} className={`flex-1 py-2 text-[8px] font-black uppercase rounded-md transition-all ${movementForm.direction === 'IN' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`}>Entrée / Dépôt</button>
                       <button type="button" onClick={()=>setMovementForm({...movementForm, direction: 'OUT'})} className={`flex-1 py-2 text-[8px] font-black uppercase rounded-md transition-all ${movementForm.direction === 'OUT' ? 'bg-white shadow-sm text-red-600' : 'text-slate-400'}`}>Sortie / Retrait</button>
                    </div>

                    <input required type="number" placeholder="MONTANT" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] font-black outline-none focus:border-emerald-600" value={movementForm.amount} onChange={e => setMovementForm({...movementForm, amount: e.target.value})} />
                    <div className="grid grid-cols-2 gap-2">
                      {['ESPECES', 'BANQUE'].map(m => (
                        <button key={m} type="button" onClick={() => setMovementForm({...movementForm, method: m})} className={`py-2 rounded-lg border text-[9px] font-black uppercase transition-all ${movementForm.method === m ? 'bg-slate-900 text-white' : 'bg-white text-slate-400'}`}>{m}</button>
                      ))}
                    </div>
                    <input type="text" placeholder="NOTE / RÉFÉRENCE" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] font-black uppercase outline-none" value={movementForm.reference} onChange={e => setMovementForm({...movementForm, reference: e.target.value})} />
                  </div>
                  <button type="submit" disabled={isProcessing} className={`w-full py-3.5 rounded-xl font-black text-[10px] uppercase text-white shadow-lg transition-all active:scale-95 ${movementForm.direction === 'IN' ? 'bg-emerald-600' : 'bg-red-600'}`}>
                    {isProcessing ? <Loader2 size={16} className="animate-spin mx-auto"/> : `Valider ${movementForm.direction === 'IN' ? 'Entrée' : 'Sortie'}`}
                  </button>
                </form>

                <div className="pt-6 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[9px] font-black text-slate-400 uppercase">Résumé Ventes (Auto)</span>
                    <TrendingUp size={14} className="text-blue-500"/>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                    <p className="text-[8px] font-black text-blue-400 uppercase">Cash Encaissé (Hors Crédit)</p>
                    <p className="text-xl font-black text-blue-600 mt-1">{cashFromSales.toLocaleString()} <span className="text-[10px]">CFA</span></p>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAddOutcome} className="space-y-4">
                <h3 className="text-[10px] font-black uppercase text-red-600 italic flex items-center gap-2">
                  <ArrowDownCircle size={16}/> Enregistrer une Dépense
                </h3>
                <div className="space-y-4">
                  <input required type="text" placeholder="LIBELLÉ (EX: LOYER, SALAIRE...)" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] font-black uppercase outline-none focus:border-red-600" value={outcomeForm.title} onChange={e => setOutcomeForm({...outcomeForm, title: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input required type="number" placeholder="MONTANT" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] font-black outline-none" value={outcomeForm.amount} onChange={e => setOutcomeForm({...outcomeForm, amount: e.target.value})} />
                    <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[9px] font-black uppercase outline-none" value={outcomeForm.category} onChange={e => setOutcomeForm({...outcomeForm, category: e.target.value})}>
                      {['LOYER', 'SALAIRE', 'TRANSPORT', 'FACTURE', 'AUTRE'].map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <textarea rows="3" placeholder="NOTES COMPLÉMENTAIRES..." className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] font-black uppercase outline-none resize-none" value={outcomeForm.note} onChange={e => setOutcomeForm({...outcomeForm, note: e.target.value})} />
                </div>
                <button type="submit" disabled={isProcessing} className="w-full py-3.5 rounded-xl font-black text-[10px] uppercase text-white shadow-lg bg-red-600 transition-all active:scale-95">
                  {isProcessing ? <Loader2 size={16} className="animate-spin mx-auto"/> : "Enregistrer la Dépense"}
                </button>
              </form>
            )}
          </aside>

          {/* LISTE DROITE */}
          <section className="flex-1 p-6 overflow-y-auto bg-slate-50/50">
            <div className="max-w-2xl mx-auto space-y-4">
              <h4 className="text-[9px] font-black uppercase italic text-slate-400 mb-6 flex items-center gap-2 tracking-widest">
                <History size={14}/> Journal des flux financiers
              </h4>

              {activeTab === 'entries' ? (
                <>
                  {/* Mouvements IN */}
                  {todayMovements.filter(m => m.direction !== "OUT").map(m => (
                    <div key={m._id} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center gap-4 hover:border-emerald-200 transition-all group">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-600"><Plus size={18}/></div>
                      <div className="flex-1">
                        <h5 className="font-black text-[11px] uppercase text-slate-800">{m.method} (DÉPÔT)</h5>
                        <p className="text-[8px] font-black text-slate-400 uppercase">{m.reference || "Aucune note"}</p>
                      </div>
                      <div className="text-right pr-2">
                        <p className="font-black text-xs text-emerald-600">+{m.amount.toLocaleString()}</p>
                      </div>
                      <button onClick={() => deleteItem(m._id, 'payment')} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"><Trash2 size={14}/></button>
                    </div>
                  ))}
                  {/* Ventes */}
                  {todaySales.map(s => (
                    <div key={s._id} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex items-center gap-4 opacity-75">
                       <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50 text-blue-500"><TrendingUp size={18}/></div>
                       <div className="flex-1"><h5 className="font-black text-[11px] uppercase text-slate-600 italic">Vente Directe</h5></div>
                       <div className="text-right pr-10">
                         <p className="font-black text-xs text-blue-600">+{((s.totalAmount||0)-(s.creditAmount||0)).toLocaleString()}</p>
                       </div>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  {/* Dépenses */}
                  {todayExp.map(e => (
                    <div key={e._id} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center gap-4 hover:border-red-200 transition-all group">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-red-50 text-red-600"><ArrowDownCircle size={18}/></div>
                      <div className="flex-1">
                        <h5 className="font-black text-[11px] uppercase text-slate-800">{e.title}</h5>
                        <p className="text-[8px] font-black text-red-400 uppercase italic">{e.category}</p>
                      </div>
                      <div className="text-right pr-2">
                        <p className="font-black text-xs text-red-600">-{e.amount.toLocaleString()}</p>
                      </div>
                      <button onClick={() => deleteItem(e._id, 'expense')} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"><Trash2 size={14}/></button>
                    </div>
                  ))}
                  {/* Mouvements OUT (Retraits) */}
                  {todayMovements.filter(m => m.direction === "OUT").map(m => (
                    <div key={m._id} className="bg-white border border-slate-100 p-4 rounded-2xl flex items-center gap-4 border-l-4 border-l-red-500 hover:bg-red-50/10 transition-all">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-50 text-red-500"><ArrowRightLeft size={18}/></div>
                      <div className="flex-1">
                        <h5 className="font-black text-[11px] uppercase text-slate-800">{m.method} (RETRAIT)</h5>
                        <p className="text-[8px] font-black text-slate-400 uppercase">{m.reference || "Retrait de fonds"}</p>
                      </div>
                      <div className="text-right pr-2">
                        <p className="font-black text-xs text-red-600">-{m.amount.toLocaleString()}</p>
                      </div>
                      <button onClick={() => deleteItem(m._id, 'payment')} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-500 transition-all"><Trash2 size={14}/></button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}