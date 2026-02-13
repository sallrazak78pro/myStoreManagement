import mongoose from 'mongoose';

const CashClosingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Qui a fermé la caisse
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  date: { type: Date, default: Date.now },

  // --- 1. Données calculées par le logiciel (Théorique) ---
  openingBalance: { type: Number, default: 0 }, // Montant laissé la veille
  totalSales: { type: Number, required: true }, // Ventes encaissées
  totalExpenses: { type: Number, required: true }, // Sorties d'argent
  totalPayments: { type: Number, required: true }, // Entrées diverses (fonds)
  theoreticalBalance: { type: Number, required: true }, // Ce qu'on devrait avoir (Ouv + Ventes + Vers - Dep)

  // --- 2. Données saisies par l'utilisateur (Réel) ---
  realBalance: { type: Number, required: true }, // Ce qu'on a compté physiquement
  difference: { type: Number, required: true }, // Ecart (Réel - Théorique)

  // --- 4. Validation ---
  note: { type: String }, // Ex: "Erreur de rendu monnaie sur client X"
  status: { 
    type: String, 
    enum: ['EQUILIBRE', 'EXCEDENT', 'MANQUANT'], 
    default: 'EQUILIBRE' 
  }
}, { timestamps: true });

export default mongoose.models.CashClosing || mongoose.model('CashClosing', CashClosingSchema);