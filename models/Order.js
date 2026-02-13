import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  supplier: { type: String, required: true, default: 'Anonyme' },
  
  // Détails logistiques
  currency: { type: String, default: 'CFA' },
  exchangeRate: { type: Number, default: 1 },
  shippingFees: { type: Number, default: 0 },
  expectedDate: { type: Date },
  
  // Articles
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: { type: Number, required: true },
    unitPriceCurrency: { type: Number } // Prix d'achat dans la devise d'origine
  }],

  // Totaux
  totalAmountCFA: { type: Number, required: true },
  
  // Statut
  status: { 
    type: String, 
    enum: ['EN_ATTENTE', 'LIVRE', 'ANNULE'], 
    default: 'EN_ATTENTE' 
  },
  
  receivedAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Évite l'erreur de recompilation du modèle en développement
export default mongoose.models.Order || mongoose.model('Order', OrderSchema);