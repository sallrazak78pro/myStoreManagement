import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  return (
    <div className="fixed top-6 left-0 right-0 flex justify-center z-50 px-4">
      <nav className="flex items-center justify-between w-full max-w-5xl bg-white/80 backdrop-blur-md border border-gray-200/50 shadow-lg shadow-gray-200/20 rounded-full px-6 py-3">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-black text-white p-2 rounded-lg group-hover:bg-indigo-600 transition-colors">
            <LayoutDashboard size={20} />
          </div>
          <span className="font-bold text-lg text-gray-800 tracking-tight">StoreMaster</span>
        </Link>

        {/* Liens Centraux (Cachés sur mobile) */}
        <div className="hidden md:flex items-center gap-1 bg-gray-100/50 p-1 rounded-full border border-gray-200/50">
          <NavLink href="#features" text="Fonctionnalités" />
          <NavLink href="#pricing" text="Tarifs" />
          <NavLink href="#about" text="À propos" />
        </div>

        {/* Boutons d'action */}
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden sm:block text-sm font-medium text-gray-600 hover:text-black transition-colors px-3 py-2">
            Connexion
          </Link>
          <Link href="/register" className="bg-black text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-gray-800 hover:scale-105 transition-all shadow-md">
            S'inscrire
          </Link>
        </div>
      </nav>
    </div>
  );
}

// Petit composant pour les liens du menu
function NavLink({ href, text }) {
  return (
    <Link href={href} className="px-4 py-1.5 text-sm font-medium text-gray-600 rounded-full hover:bg-white hover:text-indigo-600 hover:shadow-sm transition-all">
      {text}
    </Link>
  );
}