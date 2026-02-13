import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Shop from "@/models/Shop"; // Important pour le populate
import bcrypt from "bcrypt";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    await connectToDatabase();

    // 1. Trouver l'utilisateur et charger ses boutiques
    // On utilise .populate('shops') pour avoir les détails (nom, adresse, etc.)
    const user = await User.findOne({ email }).populate('shops');

    if (!user) {
      return NextResponse.json({ message: "Utilisateur non trouvé" }, { status: 404 });
    }

    // 2. Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json({ message: "Mot de passe incorrect" }, { status: 401 });
    }

    // 3. Préparer les données de réponse (on ne renvoie pas le mot de passe)
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      shops: user.shops, // Contient maintenant les objets Shop complets
    };

    return NextResponse.json({ 
      message: "Connexion réussie", 
      user: userData 
    }, { status: 200 });

  } catch (error) {
    console.error("Erreur Login API:", error);
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}