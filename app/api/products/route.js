import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";

// ✅ EXPORT NOMMÉ POUR LA MÉTHODE GET
export async function GET(req) {
  try {
    await dbConnect();
    
    // Récupération de l'ID via le header (très important car pas d'URL params)
    const shopId = req.headers.get("x-shop-id");

    if (!shopId || shopId === "undefined") {
      return NextResponse.json({ error: "Shop ID manquant dans les headers" }, { status: 400 });
    }

    // Récupère les produits de cette boutique uniquement
    const products = await Product.find({ shopId }).sort({ createdAt: -1 });
    
    return NextResponse.json(products);
  } catch (error) {
    console.error("Erreur GET /api/products:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

// ✅ EXPORT NOMMÉ POUR LA MÉTHODE POST
export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();

    // Validation minimale pour un Admin
    if (!body.shopId || !body.name || !body.userId) {
      return NextResponse.json({ error: "Données incomplètes (shopId, userId ou nom manquant)" }, { status: 400 });
    }

    const newProduct = await Product.create({
      name: body.name,
      stock: Number(body.stock) || 0,
      costPrice: Number(body.costPrice) || 0,
      sellingPrice: Number(body.sellingPrice) || 0,
      category: body.category || "Général",
      userId: body.userId,
      shopId: body.shopId
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

