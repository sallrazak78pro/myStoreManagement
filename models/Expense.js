import mongoose from 'mongoose';

const ExpenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  title: { type: String, required: true }, // ex: "Loyer Décembre"
  amount: { type: Number, required: true },
  category: { 
    type: String, 
    enum: ['LOYER', 'SALAIRE', 'TRANSPORT', 'FACTURE', 'AUTRE'], 
    default: 'AUTRE' 
  },
  date: { type: Date, default: Date.now },
  note: String
});

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);