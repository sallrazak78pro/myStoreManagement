import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Shop from "@/models/Shop";

export async function PUT(req) {
  console.log("--- APPEL API UPDATE REÇU ---"); // Si tu vois ça dans le terminal, la 404 est finie
  
  try {
    await connectToDatabase();
    const body = await req.json();
    const { shopId, ...updateData } = body;

    if (!shopId) {
      return NextResponse.json({ message: "ID manquant" }, { status: 400 });
    }

    const updatedShop = await Shop.findByIdAndUpdate(
      shopId,
      { $set: updateData },
      { new: true }
    );

    return NextResponse.json({ message: "Ok", shop: updatedShop }, { status: 200 });
  } catch (error) {
    console.error("Erreur API:", error);
    return NextResponse.json({ message: "Erreur" }, { status: 500 });
  }
}