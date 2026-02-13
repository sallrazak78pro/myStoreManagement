"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Store, User, Mail, Lock, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    shopName: ""
  });
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      router.push("/login?registered=true");
    } else {
      const data = await res.json();
      alert(data.message || "Erreur lors de l'inscription");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20">
      <div className="max-w-md w-full p-8 bg-white rounded-3xl shadow-xl border border-gray-100">
        <h2 className="text-3xl font-black mb-2 italic">REJOINDRE L'ÉLITE.</h2>
        <p className="text-gray-500 mb-8 text-sm uppercase tracking-widest">Créez votre compte et votre boutique</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* NOM DE LA BOUTIQUE */}
          <div className="relative">
            <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500" size={18} />
            <input
              type="text"
              placeholder="Nom de la boutique (ex: MyStore Paris)"
              required
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-400"
              onChange={(e) => setFormData({...formData, shopName: e.target.value})}
            />
          </div>

          {/* NOM COMPLET */}
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Votre nom complet"
              required
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-400"
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          {/* EMAIL */}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="email"
              placeholder="Email professionnel"
              required
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-400"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          {/* MOT DE PASSE */}
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="password"
              placeholder="Mot de passe sécurisé"
              required
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-400"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          <button className="w-full py-4 bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-lg">
            Lancer ma boutique <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}