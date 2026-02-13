import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb'; // Assurez-vous d'avoir ce fichier pour la connexion MongoDB
import CashClosing from '@/models/CashClosing'; // Votre modèle Mongoose

/**
 * GET : Récupérer la clôture du jour pour une boutique spécifique
 */
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shopId');

    if (!shopId) {
      return NextResponse.json({ error: "Le shopId est requis" }, { status: 400 });
    }

    // Définir le début et la fin de la journée actuelle
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Chercher s'il existe déjà une clôture pour aujourd'hui
    const closing = await CashClosing.findOne({
      shopId,
      date: { $gte: startOfDay, $lte: endOfDay }
    }).populate('userId', 'name'); // Optionnel : pour avoir le nom de celui qui a fermé

    return NextResponse.json({ 
      exists: !!closing, 
      data: closing 
    });

  } catch (error) {
    console.error("Erreur GET Closure:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération" }, { status: 500 });
  }
}

/**
 * POST : Créer une nouvelle clôture de caisse
 */
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();

    const { 
      userId, 
      shopId, 
      openingBalance, 
      totalSales, 
      totalExpenses, 
      totalPayments, 
      realBalance,
      note 
    } = body;

    // Validation simple
    if (!userId || !shopId) {
      return NextResponse.json({ error: "Données obligatoires manquantes" }, { status: 400 });
    }

    // Calcul du solde théorique
    // Formule : Ouverture + Ventes + Entrées - Sorties
    const theoreticalBalance = (openingBalance || 0) + totalSales + totalPayments - totalExpenses;
    
    // Calcul de la différence (Réel - Théorique)
    const difference = realBalance - theoreticalBalance;

    // Détermination automatique du statut
    let status = 'EQUILIBRE';
    if (difference > 0) status = 'EXCEDENT';
    if (difference < 0) status = 'MANQUANT';

    const newClosing = new CashClosing({
      userId,
      shopId,
      openingBalance,
      totalSales,
      totalExpenses,
      totalPayments,
      theoreticalBalance,
      realBalance,
      difference,
      note,
      status,
      date: new Date()
    });

    await newClosing.save();

    return NextResponse.json({ 
      success: true, 
      message: "Caisse clôturée avec succès",
      data: newClosing
    });

  } catch (error) {
    console.error("Erreur POST Closure:", error);
    return NextResponse.json({ 
      error: "Erreur lors de l'enregistrement de la clôture",
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * PUT : Modifier une clôture existante (ex: ajout d'une note ou correction du réel)
 */
export async function PUT(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { id, realBalance, note } = body;

    if (!id) {
      return NextResponse.json({ error: "ID de clôture manquant" }, { status: 400 });
    }

    const existingClosing = await CashClosing.findById(id);
    if (!existingClosing) {
      return NextResponse.json({ error: "Clôture introuvable" }, { status: 404 });
    }

    // Si on modifie le montant réel, on doit recalculer la différence et le statut
    if (realBalance !== undefined) {
      existingClosing.realBalance = realBalance;
      existingClosing.difference = realBalance - existingClosing.theoreticalBalance;
      
      if (existingClosing.difference === 0) existingClosing.status = 'EQUILIBRE';
      else if (existingClosing.difference > 0) existingClosing.status = 'EXCEDENT';
      else existingClosing.status = 'MANQUANT';
    }

    if (note !== undefined) {
      existingClosing.note = note;
    }

    await existingClosing.save();

    return NextResponse.json({ 
      success: true, 
      message: "Clôture mise à jour",
      data: existingClosing
    });

  } catch (error) {
    console.error("Erreur PUT Closure:", error);
    return NextResponse.json({ error: "Erreur lors de la modification" }, { status: 500 });
  }
}