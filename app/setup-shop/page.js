"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  MapPin, Phone, Globe, Coins, 
  Percent, CheckCircle, Loader2, ArrowRight 
} from "lucide-react";

export default function SetupShop() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [shopId, setShopId] = useState("");

  const [formData, setFormData] = useState({
    description: "",
    address: { street: "", city: "", country: "Sénégal" }, // Changez le pays par défaut si besoin
    phone: "",
    currency: "CFA",
    taxRate: 0,
  });

  // 1. Récupérer l'ID de la boutique au chargement
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (storedUser.shops && storedUser.shops.length > 0) {
      // On récupère l'ID (soit l'objet complet, soit juste l'ID)
      const id = storedUser.shops[0]._id || storedUser.shops[0];
      setShopId(id);
    } else {
      // Si aucune boutique n'est trouvée, on redirige vers l'inscription
      router.push("/register");
    }
  }, [router]);

  // 2. Gérer l'envoi du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/shop/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          shopId, 
          ...formData
        }),
      });

      if (res.ok) {
        const data = await res.json();
        
        // 3. Mise à jour du localStorage pour que le Dashboard ait les bonnes infos
        const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
        currentUser.shops[0] = data.shop; // On remplace par la boutique mise à jour
        localStorage.setItem("user", JSON.stringify(currentUser));

        // 4. Redirection vers le Dashboard
        router.push("/dashboard");
      } else {
        alert("Erreur lors de la sauvegarde des informations.");
      }
    } catch (error) {
      console.error("Erreur Setup:", error);
      alert("Une erreur réseau est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-[2.5rem] shadow-2xl p-8 md:p-12 border border-gray-100">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-50 text-green-600 rounded-2xl mb-4">
            <CheckCircle size={32} />
          </div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-gray-900">
            Dernière étape !
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Configurez les détails de votre boutique pour commencer.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section Localisation */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <MapPin className="absolute left-4 top-4 text-gray-400" size={18} />
              <input
                type="text" placeholder="Rue ou Quartier" required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 font-medium"
                onChange={(e) => setFormData({...formData, address: {...formData.address, street: e.target.value}})}
              />
            </div>
            <div className="relative">
              <Globe className="absolute left-4 top-4 text-gray-400" size={18} />
              <input
                type="text" placeholder="Ville" required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 font-medium"
                onChange={(e) => setFormData({...formData, address: {...formData.address, city: e.target.value}})}
              />
            </div>
          </div>

          {/* Section Contact & Devise */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Phone className="absolute left-4 top-4 text-gray-400" size={18} />
              <input
                type="text" placeholder="Téléphone de la boutique" required
                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 font-medium"
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="relative">
              <Coins className="absolute left-4 top-4 text-gray-400" size={18} />
              <select 
                className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 font-bold appearance-none cursor-pointer"
                onChange={(e) => setFormData({...formData, currency: e.target.value})}
              >
                <option value="CFA">Franc CFA (XOF/XAF)</option>
                <option value="EUR">Euro (€)</option>
                <option value="USD">Dollar ($)</option>
                <option value="MAD">Dirham (MAD)</option>
              </select>
            </div>
          </div>

          {/* Section Taxe (Fiscale) */}
          <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
            <label className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-4 block">
              Taux de Taxe par défaut
            </label>
            <div className="flex flex-wrap gap-2 mb-4">
              {[0, 5, 18, 20].map((v) => (
                <button
                  key={v} type="button"
                  onClick={() => setFormData({...formData, taxRate: v})}
                  className={`px-6 py-2 rounded-xl font-black transition-all ${
                    formData.taxRate === v 
                    ? "bg-indigo-600 text-white shadow-lg" 
                    : "bg-white text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {v}%
                </button>
              ))}
            </div>
            <div className="relative">
              <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="number" step="0.1" placeholder="Autre taux (ex: 1.5)"
                value={formData.taxRate}
                className="w-full pl-12 pr-4 py-3 bg-white rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 font-bold"
                onChange={(e) => setFormData({...formData, taxRate: e.target.value})}
              />
            </div>
          </div>

          {/* Bouton de validation */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-black text-white rounded-[1.5rem] font-black italic text-lg flex items-center justify-center gap-3 hover:bg-gray-800 transition-all shadow-xl active:scale-95 disabled:bg-gray-400"
          >
            {loading ? <Loader2 className="animate-spin" /> : <>ACTIVER MON DASHBOARD <ArrowRight size={20} /></>}
          </button>
        </form>
      </div>
    </div>
  );
}