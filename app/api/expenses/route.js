import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Expense from '@/models/Expense';

// GET: Récupérer les dépenses d'une boutique
export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shopId');

    if (!shopId) {
      return NextResponse.json({ error: "ID de la boutique manquant" }, { status: 400 });
    }

    // On récupère les dépenses triées par date décroissante
    const expenses = await Expense.find({ shopId }).sort({ date: -1 });
    return NextResponse.json(expenses);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Créer une nouvelle dépense
export async function POST(request) {
  try {
    await dbConnect();
    const data = await request.json();
    
    const newExpense = await Expense.create(data);
    return NextResponse.json(newExpense, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT: Modifier une dépense existante
export async function PUT(request) {
  try {
    await dbConnect();
    const data = await request.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json({ error: "ID de la dépense manquant" }, { status: 400 });
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedExpense) {
      return NextResponse.json({ error: "Dépense non trouvée" }, { status: 404 });
    }

    return NextResponse.json(updatedExpense);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Supprimer une dépense
export async function DELETE(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "ID manquant" }, { status: 400 });
    }

    await Expense.findByIdAndDelete(id);
    return NextResponse.json({ message: "Dépense supprimée" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}