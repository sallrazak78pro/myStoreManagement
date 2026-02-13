"use client";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Settings, 
  LogOut, 
  Store, 
  Menu, 
  X,
  Truck,
  Wallet
} from "lucide-react";

export default function Sidebar({ shopName }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const menu = [
    { label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={22}/> },
    { label: "Inventaire", path: "/inventory", icon: <Package size={22}/> },
    { label: "Ventes", path: "/sales", icon: <ShoppingCart size={22}/> },
    { label: "Commandes", path: "/orders", icon: <Truck size={22}/> },
    { label: "finance", path: "/finance", icon: <Wallet size={22}/> },
    { label: "Réglages", path: "/settings", icon: <Settings size={22}/> },
  ];

  return (
    <>
      {/* BOUTON MOBILE */}
      <div className="lg:hidden fixed top-4 left-4 z-[100]">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-3 bg-slate-950 text-white rounded-2xl shadow-2xl"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* SIDEBAR FIXE */}
      <aside className={`
        fixed inset-y-0 left-0 z-[90] w-72 bg-white border-r border-slate-200 p-8 flex flex-col
        transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center text-white font-black italic shadow-lg shadow-slate-950/20">
            SM
          </div>
          <span className="font-black text-2xl tracking-tighter italic text-slate-950 uppercase">Master</span>
        </div>

        <nav className="flex-1 space-y-3">
          {menu.map((item) => (
            <button
              key={item.path}
              onClick={() => { router.push(item.path); setIsOpen(false); }}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-[1.5rem] transition-all font-black text-xs uppercase tracking-widest
                ${pathname === item.path 
                  ? "bg-slate-950 text-white shadow-xl shadow-slate-950/30 translate-x-1" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-950 hover:translate-x-1"
                }
              `}
            >
              {item.icon} <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-slate-100">
          <div className="bg-slate-50 p-5 rounded-[2rem] mb-4 flex items-center gap-3 border border-slate-100">
            <Store size={18} className="text-slate-950" />
            <p className="font-black italic text-slate-950 truncate text-[10px] uppercase leading-tight">
              {shopName || "Master Shop"}
            </p>
          </div>
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center gap-3 text-red-600 font-black text-[10px] uppercase p-4 hover:bg-red-50 rounded-2xl transition-all group"
          >
            <LogOut size={18} className="group-hover:scale-110 transition-transform" /> 
            DÉCONNEXION
          </button>
        </div>
      </aside>

      {/* FOND SOMBRE MOBILE */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[80] lg:hidden animate-in fade-in duration-300" 
          onClick={() => setIsOpen(false)} 
        />
      )}
    </>
  );
}