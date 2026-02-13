import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Payment from '@/models/Payment';

// GET: Récupérer les versements d'une boutique
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shopId');

    if (!shopId) {
      return NextResponse.json({ error: "ID de la boutique manquant" }, { status: 400 });
    }

    const payments = await Payment.find({ shopId }).sort({ date: -1 });
    return NextResponse.json(payments);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Créer un nouveau versement
export async function POST(request) {
  try {
    await dbConnect();
    const data = await request.json();
    
    const newPayment = await Payment.create(data);
    return NextResponse.json(newPayment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT: Modifier un versement existant
export async function PUT(request) {
  try {
    await dbConnect();
    const data = await request.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json({ error: "ID du versement manquant" }, { status: 400 });
    }

    const updatedPayment = await Payment.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedPayment) {
      return NextResponse.json({ error: "Versement non trouvé" }, { status: 404 });
    }

    return NextResponse.json(updatedPayment);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Supprimer un versement
export async function DELETE(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "ID manquant" }, { status: 400 });
    }

    await Payment.findByIdAndDelete(id);
    return NextResponse.json({ message: "Versement supprimé" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}