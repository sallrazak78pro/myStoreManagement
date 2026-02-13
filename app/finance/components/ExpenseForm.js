import React, { useState } from "react";
import { ArrowUpCircle, Loader2 } from "lucide-react";

export default function ExpenseForm({ shopId, userId, onSuccess, showFeedback, setIsProcessing, isProcessing }) {
  const [form, setForm] = useState({ title: "", amount: "", category: "AUTRE", note: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!shopId || !userId || isProcessing) return;

    setIsProcessing(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          shopId,
          title: form.title.trim(),
          amount: Number(form.amount),
          category: form.category, 
          note: form.note.trim(),
          date: new Date()
        })
      });

      if (res.ok) {
        setForm({ title: "", amount: "", category: "AUTRE", note: "" });
        showFeedback("Dépense enregistrée avec succès");
        onSuccess();
      } else {
        const err = await res.json();
        showFeedback(err.error || "Erreur enregistrement", 'error');
      }
    } catch (e) {
      showFeedback("Erreur de connexion", 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="pb-4 border-b border-slate-50">
        <h3 className="text-[11px] font-black uppercase text-red-600 flex items-center gap-2 italic">
          <ArrowUpCircle size={16}/> Enregistrer une Dépense
        </h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[9px] font-black uppercase text-slate-400 block mb-1.5 ml-1">Libellé de la dépense</label>
          <input 
            required 
            type="text" 
            placeholder="EX: FACTURE SNE DÉCEMBRE" 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[11px] font-black uppercase outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-600 transition-all" 
            value={form.title} 
            onChange={e => setForm({...form, title: e.target.value})} 
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[9px] font-black uppercase text-slate-400 block mb-1.5 ml-1">Montant (CFA)</label>
            <input 
              required 
              type="number" 
              placeholder="0" 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[11px] font-black outline-none focus:border-red-600" 
              value={form.amount} 
              onChange={e => setForm({...form, amount: e.target.value})} 
            />
          </div>
          <div>
            <label className="text-[9px] font-black uppercase text-slate-400 block mb-1.5 ml-1">Type de Charge</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-2 text-[10px] font-black uppercase outline-none" 
              value={form.category} 
              onChange={e => setForm({...form, category: e.target.value})}
            >
              {['LOYER', 'SALAIRE', 'TRANSPORT', 'FACTURE', 'AUTRE'].map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-[9px] font-black uppercase text-slate-400 block mb-1.5 ml-1">Notes Additionnelles</label>
          <textarea 
            rows="3" 
            placeholder="PRÉCISIONS SUR LE PAIEMENT..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[11px] font-black uppercase outline-none focus:border-red-600 resize-none" 
            value={form.note} 
            onChange={e => setForm({...form, note: e.target.value})} 
          />
        </div>
      </div>
      
      {/* Bouton avec style inline ROUGE */}
      <button 
        type="submit" 
        disabled={isProcessing} 
        className="w-full py-4 rounded-xl font-black text-[10px] uppercase italic tracking-widest text-white shadow-xl shadow-red-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        style={{ backgroundColor: '#dc2626' }}
      >
        {isProcessing ? <Loader2 className="animate-spin" size={16}/> : "Confirmer Sortie de Fonds"}
      </button>
    </form>
  );
}