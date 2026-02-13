import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Sale from "@/models/Sale";
import Product from "@/models/Product";

/**
 * GET : Récupère les ventes filtrées par date
 */
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get("shopId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!shopId) return NextResponse.json({ error: "Shop ID manquant" }, { status: 400 });

    let query = { shopId };

    // Filtrage par plage de dates
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);

      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      query.date = { $gte: start, $lte: end };
    }

    const sales = await Sale.find(query).sort({ date: -1 });
    return NextResponse.json(sales);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * POST : Nouvelle vente + mise à jour stock
 */
export async function POST(req) {
  try {
    await connectDB();
    const { items, totalAmount, userId, shopId } = await req.json();
    
    const newSale = await Sale.create({ userId, shopId, items, totalAmount, date: Date.now() });

    // Déduction stock
    await Promise.all(items.map(item => 
      Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } })
    ));

    return NextResponse.json(newSale, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * PUT : Modification d'une vente (Vrai cycle de mise à jour stock)
 */
export async function PUT(req) {
  try {
    await connectDB();
    const { saleId, items, totalAmount } = await req.json();
    
    const oldSale = await Sale.findById(saleId);
    if (!oldSale) return NextResponse.json({ error: "Vente introuvable" }, { status: 404 });

    // 1. Remise en stock des anciens items
    await Promise.all(oldSale.items.map(item => 
      Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
    ));

    // 2. Mise à jour de la vente
    const updatedSale = await Sale.findByIdAndUpdate(saleId, { items, totalAmount, updatedAt: Date.now() }, { new: true });

    // 3. Déduction du nouveau stock
    await Promise.all(items.map(item => 
      Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } })
    ));

    return NextResponse.json(updatedSale, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}