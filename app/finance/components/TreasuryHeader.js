import React from "react";
import { Wallet, Calendar, Lock, CheckCircle2, Loader2, TrendingDown, TrendingUp } from "lucide-react";

export default function TreasuryHeader({ 
  solde = 0, 
  cashFromSales = 0, 
  todayPayVal = 0, 
  todayExpVal = 0, 
  activeTab, 
  setActiveTab, 
  handleClosure, 
  isAlreadyClosed, 
  isProcessing 
}) {
  
  // Formatage sécurisé pour éviter l'erreur "toLocaleString of undefined"
  const formatCurrency = (amount) => {
    const value = amount || 0;
    return value.toLocaleString('fr-FR');
  };

  const totalEntrees = (cashFromSales || 0) + (todayPayVal || 0);

  return (
    <header className="bg-white border-b border-slate-200 shrink-0 sticky top-0 z-30 w-full">
      <style>{`
        .btn-cloturer {
          background-color: #f97316;
          color: white;
          border: none;
          padding: 10px 24px;
          border-radius: 12px;
          font-weight: 900;
          text-transform: uppercase;
          font-size: 11px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px 0 rgba(249, 115, 22, 0.39);
        }

        .btn-cloturer:hover:not(:disabled) {
          background-color: #ea580c;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(249, 115, 22, 0.45);
        }

        .btn-cloturer:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-cloturer:disabled {
          background-color: #e2e8f0;
          color: #94a3b8;
          cursor: not-allowed;
          box-shadow: none;
        }

        .pulse-animation {
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(249, 115, 22, 0); }
          100% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0); }
        }
      `}</style>

      <div className="px-8 py-5 flex flex-col xl:flex-row justify-between items-center gap-6">
        
        {/* BLOC TITRE */}
        <div className="flex items-center gap-4 self-start xl:self-center">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white bg-slate-900 shadow-lg shrink-0">
            <Wallet size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold uppercase italic tracking-tighter leading-none text-slate-900">Trésorerie</h1>
            <p className="text-[10px] font-bold text-slate-400 mt-1 flex items-center gap-1.5 uppercase tracking-widest">
              <Calendar size={12} className="text-blue-500"/> 
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
        </div>

        {/* BLOC STATISTIQUES & ACTIONS */}
        <div className="flex flex-wrap items-center justify-end gap-6 w-full xl:w-auto">
          
          <div className="text-right">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center justify-end gap-1">
              <TrendingUp size={12} className="text-emerald-500"/> Entrées
            </p>
            <p className="text-sm font-bold text-emerald-600">+{formatCurrency(totalEntrees)} F</p>
          </div>

          <div className="text-right">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center justify-end gap-1">
              <TrendingDown size={12} className="text-red-500"/> Dépenses
            </p>
            <p className="text-sm font-bold text-red-600">-{formatCurrency(todayExpVal)} F</p>
          </div>
          
          <div className="text-right px-6 py-2.5 rounded-xl bg-slate-900 shadow-xl min-w-[160px]">
            <p className="text-[8px] font-bold text-white/50 uppercase mb-0.5 tracking-widest">Solde en Caisse</p>
            <p className="text-xl font-black text-white tabular-nums">
              {formatCurrency(solde)} <span className="text-[10px] opacity-60 font-normal ml-1 text-slate-400">CFA</span>
            </p>
          </div>

          <button 
            onClick={handleClosure}
            disabled={isAlreadyClosed || isProcessing}
            className={`btn-cloturer ${!isAlreadyClosed && !isProcessing ? 'pulse-animation' : ''}`}
          >
            {isProcessing ? (
              <Loader2 size={18} className="animate-spin"/>
            ) : isAlreadyClosed ? (
              <Lock size={18}/>
            ) : (
              <CheckCircle2 size={18}/>
            )}
            <span>{isAlreadyClosed ? "Journée Fermée" : "Clôturer la Caisse"}</span>
          </button>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="px-8 flex gap-2 border-t border-slate-50">
        <button 
          onClick={() => setActiveTab("expenses")} 
          className={`text-[10px] font-bold uppercase py-4 px-8 border-b-2 transition-all ${
            activeTab === 'expenses' 
            ? 'text-red-600 border-red-600 bg-red-50/50' 
            : 'text-slate-400 border-transparent hover:text-slate-600'
          }`}
        >
          Sorties / Charges
        </button>
        <button 
          onClick={() => setActiveTab("payments")} 
          className={`text-[10px] font-bold uppercase py-4 px-8 border-b-2 transition-all ${
            activeTab === 'payments' 
            ? 'text-emerald-600 border-emerald-600 bg-emerald-50/50' 
            : 'text-slate-400 border-transparent hover:text-slate-600'
          }`}
        >
          Versements / Dépôts
        </button>
      </div>
    </header>
  );
}