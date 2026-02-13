import React, { useState } from "react";
import { Banknote, Landmark, Loader2, Plus } from "lucide-react";

export default function PaymentForm({ shopId, userId, onSuccess, showFeedback, setIsProcessing, isProcessing }) {
  const [form, setForm] = useState({ amount: "", method: "ESPECES", reference: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!shopId || !userId || isProcessing) return;

    setIsProcessing(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          shopId,
          amount: Number(form.amount),
          method: form.method,
          reference: form.reference.trim(),
          type: 'VERSEMENT',
          date: new Date()
        })
      });

      if (res.ok) {
        setForm({ amount: "", method: "ESPECES", reference: "" });
        showFeedback("Versement effectué");
        onSuccess();
      } else {
        const err = await res.json();
        showFeedback(err.error || "Erreur versement", 'error');
      }
    } catch (e) {
      showFeedback("Erreur serveur", 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="pb-4 border-b border-slate-50">
        <h3 className="text-[11px] font-black uppercase text-emerald-600 flex items-center gap-2 italic">
          <Banknote size={16}/> Versement & Dépôt
        </h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[9px] font-black uppercase text-slate-400 block mb-1.5 ml-1">Montant déposé</label>
          <input 
            required 
            type="number" 
            placeholder="0"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[11px] font-black outline-none focus:border-emerald-600" 
            value={form.amount} 
            onChange={e => setForm({...form, amount: e.target.value})} 
          />
        </div>

        <div>
          <label className="text-[9px] font-black uppercase text-slate-400 block mb-1.5 ml-1">Mode de Versement</label>
          <div className="grid grid-cols-2 gap-3">
            <button 
              type="button" 
              onClick={() => setForm({...form, method: 'ESPECES'})} 
              className="py-3 rounded-xl border text-[9px] font-black uppercase transition-all flex items-center justify-center gap-2"
              style={{ 
                backgroundColor: form.method === 'ESPECES' ? '#10b981' : '#fff', 
                color: form.method === 'ESPECES' ? '#fff' : '#94a3b8', 
                borderColor: form.method === 'ESPECES' ? '#10b981' : '#e2e8f0' 
              }}
            >
              <Banknote size={14}/> Espèces
            </button>
            <button 
              type="button" 
              onClick={() => setForm({...form, method: 'BANQUE'})} 
              className="py-3 rounded-xl border text-[9px] font-black uppercase transition-all flex items-center justify-center gap-2"
              style={{ 
                backgroundColor: form.method === 'BANQUE' ? '#10b981' : '#fff', 
                color: form.method === 'BANQUE' ? '#fff' : '#94a3b8', 
                borderColor: form.method === 'BANQUE' ? '#10b981' : '#e2e8f0' 
              }}
            >
              <Landmark size={14}/> Banque
            </button>
          </div>
        </div>

        <div>
          <label className="text-[9px] font-black uppercase text-slate-400 block mb-1.5 ml-1">Référence (N° Reçu / Borderau)</label>
          <input 
            type="text" 
            placeholder="EX: REF-BK-4421" 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-[11px] font-black uppercase outline-none focus:border-emerald-600" 
            value={form.reference} 
            onChange={e => setForm({...form, reference: e.target.value})} 
          />
        </div>
      </div>
      
      {/* Bouton avec style inline VERT */}
      <button 
        type="submit" 
        disabled={isProcessing} 
        className="w-full py-4 rounded-xl font-black text-[10px] uppercase italic tracking-widest text-white shadow-xl shadow-emerald-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        style={{ backgroundColor: '#10b981' }}
      >
         {isProcessing ? <Loader2 className="animate-spin" size={16}/> : "Enregistrer le Versement"}
      </button>
    </form>
  );
}