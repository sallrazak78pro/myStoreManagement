import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  amount: { type: Number, required: true },
  method: { 
    type: String, 
    enum: ['ESPECES', 'BANQUE'], 
    required: true 
  },
  date: { type: Date, default: Date.now },
  reference: { type: String , require: false} // ex: Numéro de reçu bancaire
});

export default mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);