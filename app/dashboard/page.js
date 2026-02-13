"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar"; 
import { Plus, TrendingUp, ArrowUpRight, ShoppingBag, PackageCheck, Calendar } from "lucide-react";

export default function Dashboard() {
  const [shop, setShop] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    
    // Protection de la route
    if (!userData) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(userData);
    if (user.shops?.length > 0) {
      setShop(user.shops[0]);
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* SIDEBAR (Fixe à gauche, largeur w-72) */}
      <Sidebar shopName={shop?.shopName} />

      {/* CONTENU PRINCIPAL : lg:pl-72 est LA correction pour éviter le chevauchement */}
      <main className="lg:pl-72 min-h-screen">
        <div className="p-6 md:p-12">
          
          {/* ESPACE POUR LE BOUTON MOBILE SUR PETIT ÉCRAN */}
          <div className="h-16 lg:hidden" />

          {/* EN-TÊTE */}
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-3">
                  <Calendar size={16} className="text-indigo-600" />
                  <span className="text-slate-950 font-black text-xs uppercase tracking-[0.2em]">Mercredi 31 Décembre 2025</span>
              </div>
              <h1 className="text-6xl md:text-8xl font-black italic text-slate-950 uppercase tracking-tighter leading-none">
                Overview.
              </h1>
            </div>
            
            <button className="w-full md:w-auto bg-slate-950 text-white px-10 py-5 rounded-[2rem] font-black italic text-sm shadow-2xl flex items-center justify-center gap-3 hover:bg-slate-800 transition-all">
              <Plus size={20} strokeWidth={3} /> NOUVELLE VENTE
            </button>
          </header>

          {/* GRILLE DE STATISTIQUES */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            
            {/* Revenus */}
            <div className="bg-slate-950 p-10 rounded-[3rem] text-white flex flex-col justify-between min-h-[250px] shadow-2xl transition-transform hover:scale-[1.02]">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50 text-indigo-300">Revenus Mensuels</p>
              <div>
                  <h2 className="text-5xl font-black italic tracking-tighter mb-1 leading-none">12.450.000</h2>
                  <p className="font-bold text-sm opacity-80 uppercase">{shop?.currency || 'CFA'}</p>
              </div>
              <div className="inline-flex bg-white/10 self-start px-4 py-2 rounded-full font-black text-[10px] italic text-emerald-400 uppercase">
                  +14% VS MOIS DERNIER
              </div>
            </div>

            {/* Ventes */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col justify-between min-h-[250px]">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ventes du jour</p>
              <h3 className="text-5xl font-black italic text-slate-950 leading-none">48</h3>
              <div className="flex items-center gap-2 text-slate-950 font-black text-[10px] uppercase">
                  <ShoppingBag size={16} /> Volume stable
              </div>
            </div>

            {/* Bénéfice */}
            <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col justify-between min-h-[250px]">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Bénéfice Net</p>
              <h3 className="text-5xl font-black italic text-slate-950 tracking-tighter leading-none">+3.2M</h3>
              <div className="inline-flex items-center gap-1 text-emerald-600 font-black text-[10px] uppercase">
                  <ArrowUpRight size={16} /> Croissance Positive
              </div>
            </div>
          </div>

          {/* SECTION BASSE (Activités & Stocks) */}
          <div className="grid lg:grid-cols-2 gap-8">
              {/* Transactions */}
              <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                  <h4 className="text-xl font-black italic uppercase text-slate-950 mb-8 border-b border-slate-50 pb-4 tracking-tighter">Activité Récente</h4>
                  <div className="space-y-6">
                      <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                          <p className="font-black italic text-slate-950 uppercase text-sm tracking-tighter">Moussa Diop</p>
                          <span className="font-black text-slate-950">+45.000</span>
                      </div>
                      <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                          <p className="font-black italic text-slate-950 uppercase text-sm tracking-tighter">Awa Ndiaye</p>
                          <span className="font-black text-slate-950">+12.500</span>
                      </div>
                  </div>
              </div>

              {/* Alertes Stock */}
              <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-8">
                      <PackageCheck className="text-red-500" size={24} />
                      <h4 className="text-xl font-black italic uppercase text-slate-950 tracking-tighter">Alertes Stock</h4>
                  </div>
                  <div className="space-y-4">
                      <div className="flex justify-between items-center p-5 bg-slate-50 rounded-[2rem] border border-slate-100">
                          <span className="font-black italic text-slate-950 uppercase text-xs tracking-wider">Sucre Roux</span>
                          <span className="bg-red-500 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase">Rupture</span>
                      </div>
                  </div>
              </div>
          </div>
        </div>
      </main>
    </div>
  );
}