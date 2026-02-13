import Navbar from './components/Navbar';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Package, TrendingUp, History, 
  Receipt, ShoppingBag, CreditCard, ArrowRight 
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-indigo-100 selection:text-indigo-700">
      <Navbar />

      {/* --- HERO SECTION --- */}
      <section className="relative pt-44 pb-32 px-6 overflow-hidden">
        {/* Motif de fond subtil */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]"></div>
        
        <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
          <div className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold tracking-wide text-indigo-600 uppercase bg-indigo-50 rounded-full">
            Solution Tout-en-un pour Commerçants
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-10 leading-[0.9]">
            Pilotez votre business <br/>
            <span className="text-indigo-600">à 360 degrés.</span>
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mb-12 leading-relaxed">
            Plus qu'un inventaire : gérez vos produits, vos commandes fournisseurs, vos dépenses et vos versements dans un seul écosystème intelligent.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-20">
            <Link href="/register" className="px-10 py-5 bg-black text-white rounded-2xl font-bold hover:bg-gray-800 transition-all flex items-center gap-2 group shadow-2xl shadow-gray-300">
              Démarrer gratuitement 
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Ton Image dashboard.png avec un effet de profondeur */}
          <div className="w-full max-w-5xl rounded-3xl border border-gray-200 p-2 bg-gray-100/50 shadow-2xl rotate-1 group hover:rotate-0 transition-transform duration-700">
            <div className="rounded-2xl overflow-hidden border border-gray-200">
              <Image src="/dashboard.png" alt="Dashboard Preview" width={1200} height={800} priority />
            </div>
          </div>
        </div>
      </section>

      {/* --- SERVICES / MODULES --- */}
      <section id="services" className="py-32 bg-black text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-end mb-24">
            <div>
              <h2 className="text-5xl font-bold mb-6 italic tracking-tighter">UNE LOGIQUE MÉTIER <br/>SANS FAILLE.</h2>
              <p className="text-gray-400 text-lg">Nous avons transformé la complexité de la gestion en modules intuitifs basés sur vos besoins réels.</p>
            </div>
            <div className="text-right hidden lg:block">
              <span className="text-8xl font-black text-white/5 tracking-tighter uppercase">Powerhouse</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ModuleCard 
              icon={<Package className="text-indigo-400" />}
              title="Inventaire (Product)"
              desc="Suivez chaque article avec précision. Alertes de stock bas et historique des prix d'achat."
            />
            <ModuleCard 
              icon={<TrendingUp className="text-green-400" />}
              title="Ventes (Transaction)"
              desc="Enregistrez vos flux sortants. Le stock se déduis automatiquement à chaque transaction."
            />
            <ModuleCard 
              icon={<History className="text-orange-400" />}
              title="Flux (Order)"
              desc="Gérez vos commandes fournisseurs. Du bon de commande à la réception en rayon."
            />
            <ModuleCard 
              icon={<Receipt className="text-red-400" />}
              title="Coûts (Expense)"
              desc="Loyer, salaires, logistique... Déduisez vos dépenses pour connaître votre bénéfice net."
            />
            <ModuleCard 
              icon={<CreditCard className="text-blue-400" />}
              title="Trésorerie (Payment)"
              desc="Réconciliez vos comptes. Suivez les versements bancaires et les flux de caisse physique."
            />
            <ModuleCard 
              icon={<ShoppingBag className="text-purple-400" />}
              title="SAV (Returns)"
              desc="Gérez les retours et les pertes sans briser la cohérence de votre comptabilité."
            />
          </div>
        </div>
      </section>

      <footer className="py-20 bg-white text-center border-t border-gray-100">
        <p className="font-bold text-gray-400 uppercase tracking-widest text-xs mb-4">StoreMaster System v1.0</p>
        <p className="text-gray-300">© 2025 - Conçu pour les commerçants du futur.</p>
      </footer>
    </div>
  );
}

function ModuleCard({ icon, title, desc }) {
  return (
    <div className="p-10 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-indigo-500/50 transition-all group">
      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-8 group-hover:bg-indigo-500/20 transition-colors">
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-4">{title}</h3>
      <p className="text-gray-400 leading-relaxed text-sm">{desc}</p>
    </div>
  );
}