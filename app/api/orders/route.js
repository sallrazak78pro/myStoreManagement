import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

// --- GET : Récupérer les commandes d'une boutique ---
export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get("shopId");

    if (!shopId) {
      return NextResponse.json({ error: "ID Boutique manquant" }, { status: 400 });
    }

    // On peuple productId pour avoir les noms des produits dans l'historique
    const orders = await Order.find({ shopId })
      .populate("items.productId")
      .sort({ createdAt: -1 });

    return NextResponse.json(orders, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- POST : Créer une nouvelle commande ---
export async function POST(req) {
  try {
    await dbConnect();
    const data = await req.body ? await req.json() : {};

    if (!data.shopId || !data.items || data.items.length === 0) {
      return NextResponse.json({ error: "Données incomplètes" }, { status: 400 });
    }

    const newOrder = await Order.create({
      ...data,
      status: "EN_ATTENTE"
    });

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- PUT : Modifier une commande ou Confirmer la réception (Stock + CUMP) ---
export async function PUT(req) {
  try {
    await dbConnect();
    const data = await req.json();
    const { orderId, status, isUpdateDetails } = data;

    if (!orderId) {
      return NextResponse.json({ error: "ID Commande manquant" }, { status: 400 });
    }

    // CAS 1 : Mise à jour des informations de la commande (mode édition)
    if (isUpdateDetails) {
      const updatedOrder = await Order.findByIdAndUpdate(orderId, data, { new: true });
      return NextResponse.json(updatedOrder, { status: 200 });
    }

    // CAS 2 : Réception de la commande (Mise à jour des stocks et calcul CUMP)
    if (status === "LIVRE") {
      const order = await Order.findById(orderId);
      if (!order || order.status === "LIVRE") {
        return NextResponse.json({ error: "Commande déjà livrée ou introuvable" }, { status: 400 });
      }

      // Calcul des frais d'approche au prorata (optionnel, ici on simplifie)
      const shippingPerItem = order.shippingFees / order.items.reduce((acc, it) => acc + it.quantity, 0);

      for (const item of order.items) {
        const product = await Product.findById(item.productId);
        if (product) {
          const oldStock = product.stock || 0;
          const oldCost = product.costPrice || 0;
          const newQty = item.quantity;
          
          // Prix unitaire en CFA (incluant le taux de change) + part du fret
          const newCostFromOrder = (item.unitPriceCurrency * order.exchangeRate) + (shippingPerItem || 0);

          // Formule CUMP : ((Ancien Stock * Ancien Prix) + (Nouveau Stock * Nouveau Prix)) / Total Stock
          const totalQty = oldStock + newQty;
          const newCump = ((oldStock * oldCost) + (newQty * newCostFromOrder)) / totalQty;

          product.stock = totalQty;
          product.costPrice = Math.round(newCump); // On arrondit le nouveau coût moyen
          await product.save();
        }
      }

      order.status = "LIVRE";
      order.updatedAt = new Date();
      await order.save();

      return NextResponse.json({ message: "Stock et CUMP mis à jour" }, { status: 200 });
    }

    return NextResponse.json({ error: "Action non reconnue" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- DELETE : Supprimer une commande (CORRECTION DU "METHOD NOT ALLOWED") ---
export async function DELETE(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json({ error: "ID de commande manquant pour la suppression" }, { status: 400 });
    }

    // Vérifier si la commande existe et n'est pas déjà livrée
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Commande introuvable" }, { status: 404 });
    }

    if (order.status === "LIVRE") {
      return NextResponse.json({ error: "Impossible de supprimer une commande déjà réceptionnée" }, { status: 400 });
    }

    await Order.findByIdAndDelete(orderId);

    return NextResponse.json({ message: "Commande supprimée avec succès" }, { status: 200 });
  } catch (error) {
    console.error("Erreur DELETE API:", error);
    return NextResponse.json({ error: "Erreur serveur lors de la suppression" }, { status: 500 });
  }
}