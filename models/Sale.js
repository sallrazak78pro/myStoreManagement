import mongoose from 'mongoose';

const SaleSchema = new mongoose.Schema({
  // Qui a fait la vente
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Dans quelle boutique
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  
  // Tableau de produits vendus
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true } // Prix au moment de la vente
  }],

  totalAmount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  status: { type: String, enum: ['COMPLETED', 'CANCELLED'], default: 'COMPLETED' }
});

export default mongoose.models.Sale || mongoose.model('Sale', SaleSchema);