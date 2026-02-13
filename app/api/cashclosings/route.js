import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import CashClosing from "@/models/CashClosing";

/**
 * Route pour la gestion de la clôture de caisse.
 * POST : Créer une clôture (Versement = sortie de caisse)
 * PUT : Modifier une clôture existante
 * GET : Historique ou vérification du jour
 * DELETE : Supprimer une clôture
 */

export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get("shopId");
    const checkToday = searchParams.get("checkToday");

    if (!shopId) {
      return NextResponse.json({ error: "ID de la boutique manquant" }, { status: 400 });
    }

    if (checkToday) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const existingClosing = await CashClosing.findOne({
        shopId,
        date: { $gte: startOfDay, $lte: endOfDay }
      });

      return NextResponse.json({ exists: !!existingClosing, data: existingClosing });
    }

    const history = await CashClosing.find({ shopId })
      .populate("userId", "name")
      .sort({ date: -1 });

    return NextResponse.json(history);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();

    const { 
      userId, 
      shopId, 
      realBalance,
      openingBalance,
      totalSales,
      totalExpenses,
      totalPayments, // Versement = Sortie d'argent
      cashCount,
      note 
    } = body;

    if (!userId || !shopId) {
      return NextResponse.json({ error: "Données obligatoires manquantes" }, { status: 400 });
    }

    // Calcul : Solde attendu = (Ouverture + Ventes) - (Dépenses + Versements)
    const theoreticalBalance = (openingBalance + totalSales) - (totalExpenses + totalPayments);

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const alreadyClosed = await CashClosing.findOne({
      shopId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (alreadyClosed) {
      return NextResponse.json({ error: "Une clôture existe déjà pour aujourd'hui." }, { status: 400 });
    }

    const difference = realBalance - theoreticalBalance;
    let status = "EQUILIBRE";
    if (difference > 0) status = "EXCEDENT";
    if (difference < 0) status = "MANQUANT";

    const newClosing = await CashClosing.create({
      userId,
      shopId,
      date: new Date(),
      openingBalance,
      totalSales,
      totalExpenses,
      totalPayments,
      theoreticalBalance,
      realBalance,
      difference,
      cashCount,
      note,
      status
    });

    return NextResponse.json(newClosing, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: "ID de clôture requis pour la modification" }, { status: 400 });
    }

    // Recalculer les totaux si nécessaire pour la mise à jour
    if (updateData.realBalance !== undefined || updateData.totalPayments !== undefined) {
      const theoreticalBalance = (updateData.openingBalance + updateData.totalSales) - (updateData.totalExpenses + updateData.totalPayments);
      updateData.theoreticalBalance = theoreticalBalance;
      
      const difference = updateData.realBalance - theoreticalBalance;
      updateData.difference = difference;
      
      let status = "EQUILIBRE";
      if (difference > 0) status = "EXCEDENT";
      if (difference < 0) status = "MANQUANT";
      updateData.status = status;
    }

    const updatedClosing = await CashClosing.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );

    if (!updatedClosing) {
      return NextResponse.json({ error: "Clôture non trouvée" }, { status: 404 });
    }

    return NextResponse.json(updatedClosing);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID de clôture manquant" }, { status: 400 });
    }

    await CashClosing.findByIdAndDelete(id);
    return NextResponse.json({ message: "Clôture supprimée" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}