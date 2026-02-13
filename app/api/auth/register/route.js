import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Shop from "@/models/Shop";
import bcrypt from "bcrypt";

export async function POST(req) {
  try {
    const { name, email, password, shopName } = await req.json();
    await connectToDatabase();

    // 1. Vérifications de sécurité
    const userExists = await User.findOne({ email });
    if (userExists) {
      return NextResponse.json({ message: "Cet email est déjà utilisé" }, { status: 400 });
    }

    const shopExists = await Shop.findOne({ shopName });
    if (shopExists) {
      return NextResponse.json({ message: "Ce nom de boutique est déjà pris" }, { status: 400 });
    }

    // 2. Hachage du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. ÉTAPE A : Création de la Boutique (sans ownerId pour l'instant)
    const newShop = await Shop.create({
      shopName,
      ownerId: "000000000000000000000000", // Placeholder temporaire
    });

    try {
      // 4. ÉTAPE B : Création de l'Utilisateur avec l'ID de la boutique
      const newUser = await User.create({
        name,
        email,
        password: hashedPassword,
        shops: [newShop._id], // Ajout de l'ID dans le tableau shops
      });

      // 5. ÉTAPE C : Mise à jour de la boutique avec le vrai ownerId
      newShop.ownerId = newUser._id;
      await newShop.save();

      return NextResponse.json({ 
        message: "Compte et Boutique créés avec succès !",
        user: { id: newUser._id, name: newUser.name } 
      }, { status: 201 });

    } catch (userError) {
      // Si la création de l'user échoue, on supprime la boutique orpheline
      await Shop.findByIdAndDelete(newShop._id);
      throw userError;
    }

  } catch (error) {
    console.error("Erreur Inscription:", error);
    return NextResponse.json({ message: "Erreur lors de l'inscription" }, { status: 500 });
  }
}