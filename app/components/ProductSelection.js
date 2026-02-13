// app/components/ProductSelection.jsx
"use client";
import { Search, Loader2 } from "lucide-react";

export default function ProductSelection({ 
  products, 
  onSelect, 
  loading, 
  searchTerm, 
  setSearchTerm 
}) {
  
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col border-r border-slate-100 bg-slate-50/30">
      <header className="p-4 bg-white border-b border-slate-100 shrink-0">
        <h1 className="text-2xl font-black italic uppercase tracking-tighter mb-3">Produits.</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
          <input 
            type="text"
            value={searchTerm}
            placeholder="RECHERCHER UN PRODUIT..."
            className="w-full bg-slate-100 rounded-xl py-2.5 pl-10 pr-4 font-bold uppercase text-[10px] focus:ring-1 ring-black outline-none transition-all text-black"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="animate-spin text-slate-200" /></div>
        ) : (
          <div className="flex flex-wrap gap-2 justify-start">
            {filteredProducts.map(p => (
              <button
                key={p._id}
                onClick={() => onSelect(p)}
                disabled={p.stock <= 0}
                style={{ maxWidth: '105px' }}
                className={`flex-1 min-w-[105px] bg-white border border-slate-100 p-2 rounded-xl shadow-sm hover:border-black transition-all text-left flex flex-col justify-between group active:scale-95 h-28 ${p.stock <= 0 ? 'opacity-40 grayscale cursor-not-allowed' : ''}`}
              >
                <div className="flex flex-col gap-1 items-center text-center flex-1 justify-center overflow-hidden">
                  <span className="font-black text-[9px] uppercase italic leading-tight group-hover:text-indigo-600 transition-colors line-clamp-2 w-full">
                    {p.name}
                  </span>
                </div>
                
                <div className="flex justify-between items-center w-full border-t border-slate-50 pt-1">
                  <span className={`text-[7px] font-black px-1 rounded-full ${p.stock <= 5 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400'}`}>
                    {p.stock}
                  </span>
                  <span className="font-black text-black text-[9px] italic">
                    {p.sellingPrice}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}