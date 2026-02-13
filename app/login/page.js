"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        // Stockage des infos utilisateur pour l'app
        localStorage.setItem("user", JSON.stringify(data.user));
        
        // Récupération de la première boutique (la principale)
        const primaryShop = data.user.shops[0];

        // LOGIQUE DE REDIRECTION CRUCIALE :
        // Si le téléphone ou la ville n'est pas rempli, on force le setup complet
        if (!primaryShop?.phone || !primaryShop?.address?.city) {
          router.push("/setup-shop");
        } else {
          router.push("/dashboard");
        }
      } else {
        setError(data.message || "Identifiants invalides");
      }
    } catch (err) {
      setError("Une erreur réseau est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 border border-gray-100">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-black italic tracking-tighter text-gray-900">BON RETOUR.</h2>
          <p className="text-gray-500 mt-2 uppercase text-xs tracking-widest font-bold">Accédez à votre gestion</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="email"
              required
              placeholder="Email professionnel"
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-400 transition-all"
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="password"
              required
              placeholder="Mot de passe"
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 placeholder:text-gray-400 transition-all"
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-xl active:scale-95 disabled:bg-gray-400"
          >
            {loading ? <Loader2 className="animate-spin" /> : <>Entrer dans le shop <ArrowRight size={20} /></>}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500">
          Pas encore de compte ?{" "}
          <button onClick={() => router.push("/register")} className="text-indigo-600 font-bold hover:underline">
            Créer ma boutique
          </button>
        </p>
      </div>
    </div>
  );
}